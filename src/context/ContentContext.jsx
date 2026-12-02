import { createContext, useContext, useState, useEffect, useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { quests as initialQuests } from '../data/quests'
import { roles as initialRoles, characters as initialCharacters, ROLE_SPECIALTIES, resolveRoleId, getDreamProgress } from '../data/characters'
import { events as initialEvents } from '../data/events'


const ContentContext = createContext()

export const useContent = () => useContext(ContentContext)

export const ContentProvider = ({ children }) => {
    const [loading, setLoading] = useState(true)

    // States with Local fallbacks
    const [quests, setQuests] = useState(initialQuests)
    const [roles, setRoles] = useState(initialRoles)
    const [characters, setCharacters] = useState(initialCharacters)
    const [sponsors, setSponsors] = useState([])
    const [events, setEvents] = useState(initialEvents)
    const [donations, setDonations] = useState([]) // New state for donations
    const [joinApplications, setJoinApplications] = useState([]) // Join requests from /join form

    const [appSettings, setAppSettings] = useState({
        dreamworld_open: true
    })
    const [announcement, setAnnouncement] = useState({
        title: 'Welcome to DreamWorld! 🌟',
        date: 'January 18, 2026',
        content: "We're thrilled to launch DreamWorld—a space for learning, creating, and growing together.",
        linkText: "View This Week's Quests",
        linkTo: '/quests'
    })

    // --- Supabase Data Fetch ---
    const fetchData = async () => {
        try {
            setLoading(true)

            // 1. Fetch Quests
            const { data: qData } = await supabase.from('quests').select('*').order('created_at', { ascending: true })
            if (qData) {
                setQuests(qData.map(q => ({
                    ...q,
                    amountNeeded: q.amount_needed || '0',
                    amountRaised: q.amount_raised || '0',
                    fundingStatus: q.funding_status || 'not-funded',
                    galleryImages: Array.isArray(q.gallery_images) ? q.gallery_images : [],
                    completionImages: Array.isArray(q.completion_images) ? q.completion_images : [],
                    completionNote: q.completion_note || '',
                    dateCompleted: q.date_completed || '',
                    steps: typeof q.steps === 'string' ? q.steps.split('\n').filter(s => s.trim()) : []
                })))
            }

            // 2. Fetch Roles
            const { data: rData } = await supabase.from('roles').select('*').order('created_at', { ascending: true })
            if (rData && rData.length > 0) {
                setRoles(rData.map(r => ({
                    ...r,
                    traits: typeof r.traits === 'string' ? r.traits.split('\n').filter(t => t.trim()) : [],
                    includes: ROLE_SPECIALTIES[r.id] || ROLE_SPECIALTIES[resolveRoleId(r.id)] || [],
                    is_exclusive: r.is_exclusive === true || r.is_exclusive === 'true'
                })))
            }

            // 3. Fetch Characters (Dreamers)
            const { data: cData } = await supabase.from('dreamers').select('*').order('order_index', { ascending: true })
            if (cData) {
                setCharacters(cData.map(c => {
                    let pending = null
                    if (c.pending_changes) {
                        try {
                            pending = typeof c.pending_changes === 'string' ? JSON.parse(c.pending_changes) : c.pending_changes
                        } catch (e) {
                            pending = null
                        }
                    } else {
                        const localPending = localStorage.getItem(`dw_pending_edit_${c.id}`)
                        if (localPending) {
                            try { pending = JSON.parse(localPending) } catch (e) {}
                        }
                    }

                    const xpProgress = getDreamProgress(c.points)
                    return {
                        ...c,
                        coverImage: c.cover_image,
                        joinedDate: c.joined_date,
                        pending_changes: pending,
                        clan: c.clan || null,
                        themes: typeof c.themes === 'string' ? c.themes.split(',').map(t => t.trim()).filter(Boolean) : [],
                        socials: { youtube: c.youtube, instagram: c.instagram, facebook: c.facebook, twitter: c.twitter },
                        level: xpProgress.dreamLevel,
                        points: xpProgress.totalXp,
                        xpProgress,
                        stats: {
                            knowledge: c.stat_knowledge ?? 50,
                            discipline: c.stat_discipline ?? 50,
                            charisma: c.stat_charisma ?? 50,
                            creativity: c.stat_creativity ?? 50,
                            courage: c.stat_courage ?? 50,
                            physique: c.stat_physique ?? 50,
                            empathy: c.stat_empathy ?? 50,
                            essence: c.stat_essence ?? 50
                        }
                    }
                }))
            }

            // 3b. Fetch Sponsors (Dedicated Table)
            const { data: sData } = await supabase.from('sponsors').select('*').order('created_at', { ascending: true })
            if (sData) {
                setSponsors(sData.map(s => ({
                    ...s,
                    themes: typeof s.themes === 'string' ? s.themes.split(',').map(t => t.trim()).filter(Boolean) : []
                })))

                // Extract system settings if exists
                const settingsRow = sData.find(s => s.id === 'system_settings')
                if (settingsRow) {
                    try {
                        const parsed = typeof settingsRow.bio === 'string' ? JSON.parse(settingsRow.bio) : settingsRow.bio
                        setAppSettings({
                            dreamworld_open: parsed?.dreamworld_open !== false
                        })
                    } catch (e) {
                        console.error("Failed to parse app settings:", e)
                    }
                }
            }

            // 4. Fetch Events
            const { data: eData } = await supabase.from('events').select('*').order('created_at', { ascending: true })
            if (eData) {
                setEvents(eData.map(e => ({
                    ...e,
                    amountNeeded: e.amount_needed || '0',
                    amountRaised: e.amount_raised || '0',
                    fundingStatus: e.funding_status || 'not-funded',
                    galleryImages: Array.isArray(e.gallery_images) ? e.gallery_images : [],
                    completionImages: Array.isArray(e.completion_images) ? e.completion_images : [],
                    completionNote: e.completion_note || '',
                    dateCompleted: e.date_completed || '',
                    registrationLink: e.registration_link || ''
                })))
            }

            // 5. Fetch Announcement
            const { data: aData } = await supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(1)
            if (aData && aData[0]) {
                setAnnouncement({
                    ...aData[0],
                    linkText: aData[0].link_text,
                    linkTo: aData[0].link_to
                })
            }

            // 6. Fetch Recent Donations (Limit 50 for admin performance)
            const { data: dData } = await supabase.from('donations').select('*').order('created_at', { ascending: false }).limit(50)
            if (dData) {
                setDonations(dData)
            }

            // 7. Fetch Join Applications
            let { data: jData, error: jErr } = await supabase.from('joindream').select('*').order('id', { ascending: false })
            if (jErr) {
                console.warn("Failed to fetch joindream ordered by id:", jErr)
                const { data: fallbackJData, error: fallbackErr } = await supabase.from('joindream').select('*')
                if (fallbackErr) console.error("Error fetching joindream fallback:", fallbackErr)
                jData = fallbackJData
            }
            if (jData) {
                setJoinApplications(jData)
            }


            setLoading(false)
        } catch (error) {
            console.error("Supabase Fetch Error:", error)
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    // --- Helper Methods ---
    const saveToSupabase = async (table, data, isDelete = false, id = null) => {
        try {
            if (isDelete) {
                const { error } = await supabase.from(table).delete().eq('id', id)
                if (error) throw error
            } else {
                const { error } = await supabase.from(table).upsert(data)
                if (error) throw error
            }
            return true
        } catch (error) {
            console.error(`Supabase Error (${table}):`, error)
            alert(`Database Error: ${error.message}`)
            return false
        }
    }

    // --- Actions ---

    const addQuest = async (newQuest) => {
        const id = `quest-${Date.now()}`
        const payload = {
            id,
            title: newQuest.title,
            purpose: newQuest.purpose,
            difficulty: newQuest.difficulty,
            time_needed: newQuest.timeNeeded,
            steps: Array.isArray(newQuest.steps) ? newQuest.steps.join('\n') : newQuest.steps,
            impact: newQuest.impact,
            share_prompt: newQuest.sharePrompt,
            amount_needed: parseFloat(newQuest.amountNeeded || 0),
            funding_status: newQuest.needsFunding ? 'active' : 'not-funded'
        }
        if (await saveToSupabase('quests', payload)) fetchData()
    }

    const updateQuest = async (id, updated) => {
        const payload = {
            id,
            title: updated.title,
            purpose: updated.purpose,
            difficulty: updated.difficulty,
            time_needed: updated.timeNeeded,
            impact: updated.impact,
            share_prompt: updated.sharePrompt,
            amount_needed: updated.amountNeeded ? parseFloat(updated.amountNeeded) : 0,
            amount_raised: updated.amountRaised ? parseFloat(updated.amountRaised) : 0,
            funding_status: updated.fundingStatus,
            gallery_images: updated.galleryImages || [],
            completion_images: updated.completionImages || [],
            completion_note: updated.completionNote || '',
            date_completed: updated.dateCompleted || null,
            steps: Array.isArray(updated.steps) ? updated.steps.join('\n') : (updated.steps || '')
        }

        if (await saveToSupabase('quests', payload)) fetchData()
    }

    const deleteQuest = async (id) => {
        if (await saveToSupabase('quests', null, true, id)) fetchData()
    }

    const addRole = async (newRole) => {
        const id = newRole.id || `role-${Date.now()}`
        const payload = {
            id,
            name: newRole.name,
            singular: newRole.singular,
            description: newRole.description,
            color: newRole.color,
            traits: Array.isArray(newRole.traits) ? newRole.traits.join('\n') : newRole.traits,
            philosophy: newRole.philosophy,
            is_exclusive: newRole.isExclusive || false,
            image: newRole.image
        }
        if (await saveToSupabase('roles', payload)) fetchData()
    }

    const updateRole = async (id, updated) => {
        const payload = {
            id,
            name: updated.name,
            singular: updated.singular,
            description: updated.description,
            color: updated.color,
            traits: Array.isArray(updated.traits) ? updated.traits.join('\n') : updated.traits,
            philosophy: updated.philosophy,
            is_exclusive: updated.isExclusive || false,
            image: updated.image
        }
        if (await saveToSupabase('roles', payload)) fetchData()
    }

    const deleteRole = async (id) => {
        if (await saveToSupabase('roles', null, true, id)) fetchData()
    }

    const syncViableRoles = async () => {
        try {
            const existingById = new Map(roles.map(r => [r.id, r]))
            const payloads = initialRoles.map(role => {
                const existing = existingById.get(role.id) || existingById.get(
                    Object.keys(ROLE_SPECIALTIES).find(k => resolveRoleId(k) === role.id)
                )
                return {
                    id: role.id,
                    name: role.name,
                    singular: role.singular,
                    description: role.description,
                    color: role.color,
                    traits: Array.isArray(role.traits) ? role.traits.join('\n') : role.traits,
                    philosophy: role.philosophy,
                    is_exclusive: role.isExclusive || false,
                    image: existing?.image || role.image || ''
                }
            })

            const { error: upsertErr } = await supabase.from('roles').upsert(payloads)
            if (upsertErr) throw upsertErr

            // Migrate legacy dreamer role IDs so existing members map to the new 1-word roles
            await supabase.from('dreamers').update({ role: 'cultivator' }).eq('role', 'florist')
            await supabase.from('dreamers').update({ role: 'guardian' }).eq('role', 'ranger')

            // Remove legacy redundant role rows
            await supabase.from('roles').delete().in('id', ['florist', 'ranger'])

            await fetchData()
            return true
        } catch (err) {
            console.error('Failed to sync viable roles:', err)
            return false
        }
    }

    const addCharacter = async (newChar) => {
        const id = newChar.id || `mem-${Date.now()}`
        const payload = {
            id,
            name: newChar.name,
            role: newChar.role,
            title: newChar.title,
            avatar: newChar.avatar,
            cover_image: newChar.coverImage,
            bio: newChar.bio,
            themes: Array.isArray(newChar.themes) ? newChar.themes.join(',') : newChar.themes,
            joined_date: newChar.joinedDate || new Date().toISOString().split('T')[0],
            youtube: newChar.socials?.youtube || '',
            instagram: newChar.socials?.instagram || '',
            facebook: newChar.socials?.facebook || '',
            twitter: newChar.socials?.twitter || '',
            points: parseInt(newChar.points || 0),
            order_index: characters.length,
            stat_knowledge: parseInt(newChar.stat_knowledge === "" || newChar.stat_knowledge == null ? 50 : newChar.stat_knowledge),
            stat_discipline: parseInt(newChar.stat_discipline === "" || newChar.stat_discipline == null ? 50 : newChar.stat_discipline),
            stat_charisma: parseInt(newChar.stat_charisma === "" || newChar.stat_charisma == null ? 50 : newChar.stat_charisma),
            stat_creativity: parseInt(newChar.stat_creativity === "" || newChar.stat_creativity == null ? 50 : newChar.stat_creativity),
            stat_courage: parseInt(newChar.stat_courage === "" || newChar.stat_courage == null ? 50 : newChar.stat_courage),
            stat_physique: parseInt(newChar.stat_physique === "" || newChar.stat_physique == null ? 50 : newChar.stat_physique),
            stat_empathy: parseInt(newChar.stat_empathy === "" || newChar.stat_empathy == null ? 50 : newChar.stat_empathy),
            stat_essence: parseInt(newChar.stat_essence === "" || newChar.stat_essence == null ? 50 : newChar.stat_essence),
            passcode: newChar.passcode || null,
            theme_color: newChar.theme_color || null,
            daily_task: newChar.daily_task || null
            // clan column is missing from Supabase, intentionally removed to prevent errors
        }
        const success = await saveToSupabase('dreamers', payload)
        if (success) fetchData()
        return success
    }

    const updateCharacter = async (id, updated) => {
        const payload = {
            id,
            name: updated.name,
            role: updated.role,
            title: updated.title,
            avatar: updated.avatar,
            cover_image: updated.coverImage,
            bio: updated.bio,
            themes: Array.isArray(updated.themes) ? updated.themes.join(',') : updated.themes,
            joined_date: updated.joinedDate,
            youtube: updated.socials?.youtube || updated.youtube || '',
            instagram: updated.socials?.instagram || updated.instagram || '',
            facebook: updated.socials?.facebook || updated.facebook || '',
            twitter: updated.socials?.twitter || updated.twitter || '',
            points: parseInt(updated.points || 0),
            order_index: updated.order_index || 0,
            stat_knowledge: parseInt(updated.stat_knowledge === "" || updated.stat_knowledge == null ? 50 : updated.stat_knowledge),
            stat_discipline: parseInt(updated.stat_discipline === "" || updated.stat_discipline == null ? 50 : updated.stat_discipline),
            stat_charisma: parseInt(updated.stat_charisma === "" || updated.stat_charisma == null ? 50 : updated.stat_charisma),
            stat_creativity: parseInt(updated.stat_creativity === "" || updated.stat_creativity == null ? 50 : updated.stat_creativity),
            stat_courage: parseInt(updated.stat_courage === "" || updated.stat_courage == null ? 50 : updated.stat_courage),
            stat_physique: parseInt(updated.stat_physique === "" || updated.stat_physique == null ? 50 : updated.stat_physique),
            stat_empathy: parseInt(updated.stat_empathy === "" || updated.stat_empathy == null ? 50 : updated.stat_empathy),
            stat_essence: parseInt(updated.stat_essence === "" || updated.stat_essence == null ? 50 : updated.stat_essence),
            passcode: updated.passcode || null,
            theme_color: updated.theme_color || null,
            daily_task: updated.daily_task || null
            // clan column is missing from Supabase, intentionally removed to prevent errors
        }

        const success = await saveToSupabase('dreamers', payload)
        if (success) fetchData()
        return success
    }

    const deleteCharacter = async (id) => {
        if (await saveToSupabase('dreamers', null, true, id)) fetchData()
    }

    const updateDreamerPoints = async (characterId, newPoints) => {
        const sanitizedPoints = Math.max(0, parseInt(newPoints, 10) || 0)
        try {
            const { error } = await supabase
                .from('dreamers')
                .update({ points: sanitizedPoints })
                .eq('id', characterId)
            if (error) throw error
            await fetchData()
            return true
        } catch (err) {
            console.error('Error updating dreamer XP:', err)
            alert(`Database Error: ${err.message}`)
            return false
        }
    }

    const requestProfileUpdate = async (characterId, requestedChanges) => {
        try {
            const char = characters.find(c => c.id === characterId)
            const payloadChanges = {
                name: requestedChanges.name ?? char?.name ?? '',
                title: requestedChanges.title ?? char?.title ?? '',
                avatar: requestedChanges.avatar ?? char?.avatar ?? '',
                cover_image: requestedChanges.coverImage ?? requestedChanges.cover_image ?? char?.coverImage ?? char?.cover_image ?? '',
                bio: requestedChanges.bio ?? char?.bio ?? '',
                themes: Array.isArray(requestedChanges.themes) ? requestedChanges.themes.join(',') : (requestedChanges.themes ?? char?.themes ?? ''),
                youtube: requestedChanges.youtube ?? char?.socials?.youtube ?? char?.youtube ?? '',
                instagram: requestedChanges.instagram ?? char?.socials?.instagram ?? char?.instagram ?? '',
                facebook: requestedChanges.facebook ?? char?.socials?.facebook ?? char?.facebook ?? '',
                twitter: requestedChanges.twitter ?? char?.socials?.twitter ?? char?.twitter ?? '',
                requested_at: new Date().toISOString()
            }

            localStorage.setItem(`dw_pending_edit_${characterId}`, JSON.stringify(payloadChanges))

            const { error } = await supabase.from('dreamers').update({
                pending_changes: JSON.stringify(payloadChanges)
            }).eq('id', characterId)

            if (error) {
                console.warn('Supabase update warning (fallback to local state):', error.message)
            }
            await fetchData()
            return true
        } catch (err) {
            console.error('Error submitting profile update:', err)
            return false
        }
    }

    const approveProfileUpdate = async (characterId) => {
        try {
            const char = characters.find(c => c.id === characterId)
            if (!char) return false

            const pending = char.pending_changes || JSON.parse(localStorage.getItem(`dw_pending_edit_${characterId}`) || 'null')
            if (!pending) return false

            const payload = {
                id: characterId,
                name: pending.name || char.name,
                title: pending.title || char.title,
                avatar: pending.avatar || char.avatar,
                cover_image: pending.cover_image || pending.coverImage || char.coverImage || char.cover_image,
                bio: pending.bio || char.bio,
                themes: Array.isArray(pending.themes) ? pending.themes.join(',') : (pending.themes || char.themes || ''),
                youtube: pending.youtube || char.socials?.youtube || char.youtube || '',
                instagram: pending.instagram || char.socials?.instagram || char.instagram || '',
                facebook: pending.facebook || char.socials?.facebook || char.facebook || '',
                twitter: pending.twitter || char.socials?.twitter || char.twitter || '',
                pending_changes: null
            }

            localStorage.removeItem(`dw_pending_edit_${characterId}`)

            const { error } = await supabase.from('dreamers').update(payload).eq('id', characterId)
            if (error) throw error

            await fetchData()
            return true
        } catch (err) {
            console.error('Error approving profile update:', err)
            alert(`Approval failed: ${err.message}`)
            return false
        }
    }

    const rejectProfileUpdate = async (characterId) => {
        try {
            localStorage.removeItem(`dw_pending_edit_${characterId}`)
            await supabase.from('dreamers').update({ pending_changes: null }).eq('id', characterId)
            await fetchData()
            return true
        } catch (err) {
            console.error('Error rejecting profile update:', err)
            return false
        }
    }

    const clearAllDreamers = async () => {
        try {
            const toDelete = characters.filter(c => !c.name?.toLowerCase().includes('justice') && !c.is_creator && !c.isCreator)
            for (const c of toDelete) {
                await supabase.from('dreamers').delete().eq('id', c.id)
                localStorage.removeItem(`dw_pending_edit_${c.id}`)
            }
            await fetchData()
            return true
        } catch (err) {
            console.error('Error clearing dreamers:', err)
            alert(`Clear Failed: ${err.message}`)
            return false
        }
    }

    // --- Sponsor Actions ---
    const addSponsor = async (newSponsor) => {
        const id = newSponsor.id || `sp-${Date.now()}`
        const payload = {
            id,
            name: newSponsor.name,
            title: newSponsor.title,
            avatar: newSponsor.avatar, // Same as photo URL/Logo
            bio: newSponsor.bio,
            themes: Array.isArray(newSponsor.themes) ? newSponsor.themes.join(',') : newSponsor.themes
        }
        if (await saveToSupabase('sponsors', payload)) fetchData()
    }

    const updateSponsor = async (id, updated) => {
        const payload = {
            id,
            name: updated.name,
            title: updated.title,
            avatar: updated.avatar,
            bio: updated.bio,
            themes: Array.isArray(updated.themes) ? updated.themes.join(',') : updated.themes
        }
        if (await saveToSupabase('sponsors', payload)) fetchData()
    }

    const deleteSponsor = async (id) => {
        if (await saveToSupabase('sponsors', null, true, id)) fetchData()
    }

    const addEvent = async (newEvent) => {
        const id = `ev-${Date.now()}`
        const payload = {
            id,
            title: newEvent.title,
            host: newEvent.host,
            type: newEvent.type,
            date: newEvent.date || null, // Handle optional date
            location: newEvent.location,
            description: newEvent.description,
            registration_link: newEvent.registrationLink,
            amount_needed: parseFloat(newEvent.amountNeeded || 0),
            funding_status: newEvent.needsFunding ? 'active' : 'not-funded'
        }
        if (await saveToSupabase('events', payload)) fetchData()
    }

    const updateEvent = async (id, updated) => {
        const payload = {
            id,
            title: updated.title,
            host: updated.host,
            type: updated.type,
            date: updated.date || null, // Handle optional date
            location: updated.location,
            description: updated.description,
            registration_link: updated.registrationLink,
            amount_needed: updated.amountNeeded ? parseFloat(updated.amountNeeded) : 0,
            amount_raised: updated.amountRaised ? parseFloat(updated.amountRaised) : 0,
            funding_status: updated.fundingStatus,
            gallery_images: updated.galleryImages || [],
            completion_images: updated.completionImages || [],
            completion_note: updated.completionNote || '',
            date_completed: updated.dateCompleted || null
        }

        if (await saveToSupabase('events', payload)) fetchData()
    }

    const deleteEvent = async (id) => {
        if (await saveToSupabase('events', null, true, id)) fetchData()
    }

    const updateAnnouncement = async (form) => {
        const payload = {
            title: form.title,
            date: form.date,
            content: form.content,
            link_text: form.linkText,
            link_to: form.linkTo
        }
        if (await saveToSupabase('announcements', payload)) fetchData()
    }

    const submitDreamerApplication = async (formData) => {
        const payload = {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            role: formData.role,
            whydream: formData.reason,
            whyrole: formData.roleReason,
            otherrole: formData.otherRole,
            age: formData.age,
            gender: formData.gender,
            avatar: formData.avatar || ''
        }
        const { error } = await supabase.from('joindream').insert(payload)
        if (error) throw error
        // Refresh join applications list
        let { data: jData, error: jErr } = await supabase.from('joindream').select('*').order('id', { ascending: false })
        if (jErr || !jData) {
            const { data: fallbackJData } = await supabase.from('joindream').select('*')
            jData = fallbackJData
        }
        if (jData) setJoinApplications(jData)
    }

    const deleteJoinApplication = async (id) => {
        const { error } = await supabase.from('joindream').delete().eq('id', id)
        if (error) { console.error('Error deleting join application:', error); return false }
        setJoinApplications(prev => prev.filter(a => a.id !== id))
        return true
    }

    const submitDonation = async (donationData) => {
        const payload = {
            name: donationData.name,
            email: donationData.email,
            amount: parseFloat(donationData.amount),
            type: donationData.type,
            message: donationData.message,
            date: new Date().toISOString().split('T')[0],
            status: donationData.status || 'success',
            payment_method: donationData.paymentMethod || '',
            transaction_id: donationData.transactionId || '',
            sponsorship_type: donationData.sponsorshipType || 'general',
            sponsorship_id: donationData.sponsorshipId || '',
            sponsorship_message: donationData.sponsorshipMessage || ''
        }

        const { data, error } = await supabase.from('donations').insert(payload).select()
        if (error) {
            console.error('Error saving donation:', error)
            throw error
        }

        // Update target quest/event funding
        if (donationData.sponsorshipId && donationData.sponsorshipType !== 'general') {
            const table = donationData.sponsorshipType === 'quest' ? 'quests' : 'events'
            const { data: targetData } = await supabase.from(table).select('amount_raised').eq('id', donationData.sponsorshipId).single()
            if (targetData) {
                const currentAmount = parseFloat(targetData.amount_raised || 0)
                const newAmount = (currentAmount + parseFloat(donationData.amount)).toString()
                await supabase.from(table).update({ amount_raised: newAmount }).eq('id', donationData.sponsorshipId)
            }
        }
        fetchData() // Refresh UI to show new donation
    }



    const deleteDonation = async (id) => {
        try {
            // 1. Get donation details before deleting to know what to refund
            const { data: donation, error: fetchError } = await supabase.from('donations').select('*').eq('id', id).single()
            if (fetchError || !donation) throw new Error('Donation not found')

            // 2. Delete the record
            const { error: deleteError } = await supabase.from('donations').delete().eq('id', id)
            if (deleteError) throw deleteError

            // 3. Revert funds if applicable
            if (donation.sponsorship_id && donation.sponsorship_type !== 'general') {
                const table = donation.sponsorship_type === 'quest' ? 'quests' : 'events'
                const { data: target } = await supabase.from(table).select('amount_raised').eq('id', donation.sponsorship_id).single()

                if (target) {
                    const currentRaised = parseFloat(target.amount_raised || 0)
                    const refundAmount = parseFloat(donation.amount || 0)
                    // Ensure we don't go below zero
                    const newAmount = Math.max(0, currentRaised - refundAmount).toString()

                    await supabase.from(table).update({ amount_raised: newAmount }).eq('id', donation.sponsorship_id)
                }
            }
            fetchData()
            return true
        } catch (error) {
            console.error('Error deleting donation:', error)
            alert(`Failed to delete donation: ${error.message}`)
            return false
        }
    }

    const reorderCharacter = async (id, direction) => {
        const index = characters.findIndex(c => c.id === id)
        if (index === -1) return

        const newIndex = direction === 'up' ? index - 1 : index + 1
        if (newIndex < 0 || newIndex >= characters.length) return

        // 1. Optimistic Update: Move item in local array
        const newCharacters = [...characters]
        const [movedItem] = newCharacters.splice(index, 1)
        newCharacters.splice(newIndex, 0, movedItem)

        // 2. Re-assign order_index to match new array order (0, 1, 2...)
        // This ensures CLEAN indices and fixes duplicates/nulls.
        const optimizedCharacters = newCharacters.map((c, i) => ({
            ...c,
            order_index: i
        }))

        // Update local state immediately
        setCharacters(optimizedCharacters)

        try {
            // 3. Background Sync: Update ALL indices to guarantee consistency
            // Using upsert with just ID and order_index
            const updates = optimizedCharacters.map(c => ({
                id: c.id,
                order_index: c.order_index
            }))

            const { error } = await supabase.from('dreamers').upsert(updates)

            if (error) throw error
        } catch (error) {
            console.error('Error reordering character:', error)
            // Revert state on error
            setCharacters(characters)
            alert(`Failed to save order: ${error.message}`)
        }
    }

    const updateAppSettings = async (settings) => {
        const payload = {
            id: "system_settings",
            name: "System Settings",
            title: "config",
            avatar: "none",
            bio: JSON.stringify(settings),
            themes: "",
            order_index: 999
        }
        if (await saveToSupabase('sponsors', payload)) {
            setAppSettings(settings)
            fetchData()
        }
    }

    const sponsorships = useMemo(() => {
        const qSpons = quests.filter(q => parseFloat(q.amountNeeded) > 0).map(q => ({ ...q, type: 'quest', name: q.title, description: q.purpose }));
        const eSpons = events.filter(e => parseFloat(e.amountNeeded) > 0).map(e => ({ ...e, type: 'event', name: e.title, description: e.description }));
        return [...qSpons, ...eSpons];
    }, [quests, events]);

    return (
        <ContentContext.Provider value={{
            loading,
            quests, addQuest, updateQuest, deleteQuest,
            roles, addRole, updateRole, deleteRole, syncViableRoles,
            characters, addCharacter, updateCharacter, deleteCharacter, updateDreamerPoints,
            sponsors, addSponsor, updateSponsor, deleteSponsor,
            events, addEvent, updateEvent, deleteEvent,
            announcement, updateAnnouncement,
            syncGlobalData: fetchData,
            submitDreamerApplication,
            joinApplications,
            deleteJoinApplication,
            donations,
            submitDonation,
            deleteDonation,
            reorderCharacter,
            sponsorships,
            // Profile Edit & Moderation Workflow
            requestProfileUpdate,
            approveProfileUpdate,
            rejectProfileUpdate,
            clearAllDreamers,
            // App settings
            appSettings,
            updateAppSettings
        }}>

            {children}
        </ContentContext.Provider>
    )
}

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext'
import { ROLE_SPECIALTIES, resolveRoleId } from '../data/characters'
import Card from '../components/Card'
import SectionHeader from '../components/SectionHeader'
import ImageModal from '../components/ImageModal'
import Avatar from '../components/Avatar'
import './Roles.css'

function Roles() {
  const { roles, loading } = useContent()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalImage, setModalImage] = useState('')
  const [craftQuery, setCraftQuery] = useState('')

  const normalizedQuery = craftQuery.trim().toLowerCase()

  const enrichedRoles = useMemo(() => {
    return roles.map((role) => {
      const includes =
        (Array.isArray(role.includes) && role.includes.length > 0 && role.includes) ||
        ROLE_SPECIALTIES[role.id] ||
        ROLE_SPECIALTIES[resolveRoleId(role.id)] ||
        []
      return { ...role, includes }
    })
  }, [roles])

  const filteredRoles = useMemo(() => {
    if (!normalizedQuery) return enrichedRoles
    return enrichedRoles.filter((role) => {
      const fields = [
        role.name,
        role.singular,
        role.description,
        ...(role.includes || []),
        ...(role.traits || [])
      ]
      return fields.some((field) => String(field).toLowerCase().includes(normalizedQuery))
    })
  }, [enrichedRoles, normalizedQuery])

  if (loading) return <div className="loading-state">Syncing Roles with DreamWorld...</div>

  const openLightbox = (src) => {
    if (!src) return
    setModalImage(src)
    setModalOpen(true)
  }

  return (
    <div className="roles page">
      <div className="container">
        <div className="roles-hero">
          <img src="/logo.png" alt="DreamWorld Logo" className="roles-logo" />
        </div>

        <SectionHeader
          title="DreamWorld Roles"
          subtitle="Clear, non-overlapping identities—each encompassing related real-world crafts"
        />

        <div className="roles-finder">
          <div className="roles-search-box">
            <span className="roles-search-icon" aria-hidden="true">🔍</span>
            <input
              type="text"
              className="roles-search-input"
              value={craftQuery}
              onChange={(e) => setCraftQuery(e.target.value)}
              placeholder="Find where a craft belongs (e.g. Baker, Architect, Tailor, Farmer, Fashion Designer)..."
              aria-label="Search roles and crafts"
            />
            {craftQuery && (
              <button
                type="button"
                className="roles-search-clear"
                onClick={() => setCraftQuery('')}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <ImageModal
          src={modalImage}
          alt="Role Icon"
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />

        {filteredRoles.length === 0 ? (
          <div className="roles-empty-state">
            <p>No role matched &ldquo;{craftQuery}&rdquo;.</p>
            <button type="button" className="roles-reset-btn" onClick={() => setCraftQuery('')}>
              Show All Roles
            </button>
          </div>
        ) : (
          <div className="roles-grid">
            {filteredRoles.map((role) => (
              <Link to={`/roles/${role.id}`} key={role.id} className="role-link">
                <Card>
                  <Avatar
                    src={role.image}
                    name={role.singular}
                    className="role-icon"
                    style={{ background: role.color }}
                    onClick={(e) => {
                      if (role.image) {
                        e.preventDefault()
                        e.stopPropagation()
                        openLightbox(role.image)
                      }
                    }}
                  />
                  <h3>{role.name}</h3>
                  <p className="role-description">{role.description}</p>

                  {role.includes && role.includes.length > 0 && (
                    <div className="role-includes">
                      <h4>Includes Crafts</h4>
                      <div className="role-includes-pills">
                        {role.includes.map((craft, idx) => {
                          const isMatch = normalizedQuery && craft.toLowerCase().includes(normalizedQuery)
                          return (
                            <span
                              key={idx}
                              className={`role-craft-pill ${isMatch ? 'matched' : ''}`}
                            >
                              {craft}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  <div className="role-traits">
                    <h4>Core Traits</h4>
                    <ul>
                      {(role.traits || []).slice(0, 3).map((trait, index) => (
                        <li key={index}>{trait}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="role-cta">Explore this role →</div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Roles

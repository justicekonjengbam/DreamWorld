import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext'
import { ROLE_SPECIALTIES, resolveRoleId } from '../data/characters'
import Card from '../components/Card'
import SectionHeader from '../components/SectionHeader'
import Button from '../components/Button'
import ImageModal from '../components/ImageModal'
import Avatar from '../components/Avatar'
import './RoleDetail.css'

function RoleDetail() {
  const { id } = useParams()
  const { roles, characters, loading } = useContent()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalImage, setModalImage] = useState('')

  if (loading) return <div className="loading-state">Syncing Role Path...</div>

  const resolvedId = resolveRoleId(id)
  const role = roles.find(r => r.id === id) || roles.find(r => resolveRoleId(r.id) === resolvedId)
  const members = characters.filter(c => c.role === id || resolveRoleId(c.role) === resolvedId)
  const includes =
    (role && Array.isArray(role.includes) && role.includes.length > 0 && role.includes) ||
    (role && ROLE_SPECIALTIES[role.id]) ||
    ROLE_SPECIALTIES[resolvedId] ||
    []

  const openLightbox = (src) => {
    if (!src) return
    setModalImage(src)
    setModalOpen(true)
  }

  if (!role) {
    return (
      <div className="role-detail page">
        <div className="container">
          <h2>Role not found</h2>
          <Link to="/roles"><Button>Back to Roles</Button></Link>
        </div>
      </div>
    )
  }

  return (
    <div className="role-detail page">
      <div className="container">
        <Link to="/roles" className="back-link">← Back to Roles</Link>

        <div className="role-hero">
          <Avatar
            src={role.image}
            name={role.singular}
            className="role-icon-large"
            style={{
              background: role.color,
              cursor: role.image ? 'zoom-in' : 'default'
            }}
            onClick={() => openLightbox(role.image)}
          />
          <div className="role-header">
            <h1>{role.name}</h1>
            <p className="role-description-large">{role.description}</p>
          </div>
        </div>

        <ImageModal
          src={modalImage}
          alt={role.singular}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />

        <div className="role-content">
          {includes.length > 0 && (
            <Card hover={false}>
              <h2>Included Crafts &amp; Specialties</h2>
              <div className="role-detail-crafts">
                {includes.map((craft, index) => (
                  <span key={index} className="role-detail-craft-pill">
                    {craft}
                  </span>
                ))}
              </div>
            </Card>
          )}

          <Card hover={false}>
            <h2>Philosophy</h2>
            <p className="role-philosophy">{role.philosophy}</p>
          </Card>

          <Card hover={false}>
            <h2>Core Traits &amp; Skills</h2>
            <div className="traits-grid">
              {(role.traits || []).map((trait, index) => (
                <div key={index} className="trait-item">
                  <span className="trait-icon">✦</span>
                  <span>{trait}</span>
                </div>
              ))}
            </div>
          </Card>

          <SectionHeader
            title={`Meet Our ${role.name}`}
            subtitle={`${members.length} member${members.length !== 1 ? 's' : ''} contributing to this path`}
          />

          <div className="members-grid">
            {members.map((member) => (
              <Link to={`/characters/${member.id}`} key={member.id} className="member-link">
                <Card>
                  <Avatar
                    src={member.avatar}
                    name={member.name}
                    className="member-photo"
                    onClick={(e) => {
                      e.preventDefault()
                      openLightbox(member.avatar)
                    }}
                  />
                  <h3>{member.name}</h3>
                  <p className="member-title">{member.title}</p>
                  <p className="member-bio">{member.bio}</p>
                  <div className="member-cta">View profile →</div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoleDetail

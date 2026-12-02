import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../context/ContentContext'
import { XP_PER_DREAM_LEVEL, getDreamProgress } from '../data/characters'
import Card from '../components/Card'
import SectionHeader from '../components/SectionHeader'
import Badge from '../components/Badge'
import ImageModal from '../components/ImageModal'
import Avatar from '../components/Avatar'
import './Characters.css'

function Characters() {
  const { characters, loading } = useContent()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalImage, setModalImage] = useState('')

  if (loading) return <div className="loading-state">Syncing Members with DreamWorld...</div>

  const openLightbox = (src) => {
    setModalImage(src)
    setModalOpen(true)
  }

  const topDreamers = [...characters]
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .slice(0, 3)

  return (
    <div className="characters page">
      <div className="container">
        <div className="characters-hero">
          <img src="/logo.png" alt="DreamWorld Logo" className="characters-logo" />
        </div>

        <SectionHeader
          title="Community Members"
          subtitle="Meet the people building DreamWorld together"
        />

        <div className="view-roles-banner">
          <Card hover={false}>
            <p>Not sure which DreamWorld role fits your craft (like Architect, Baker, Farmer, or Fashion Designer)?</p>
            <Link to="/roles" className="roles-banner-link">
              Explore DreamWorld Roles &amp; Crafts →
            </Link>
          </Card>
        </div>

        <ImageModal
          src={modalImage}
          alt="Member Photo"
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />

        {topDreamers.length > 0 && (
          <div className="leaderboard-section">
            <h2 className="leaderboard-title">Top Dreamers</h2>
            <p className="leaderboard-subtitle">{XP_PER_DREAM_LEVEL} XP = 1 Dream Level</p>
            <div className="leaderboard-podium">
              {topDreamers.map((character, index) => {
                const rankClass = index === 0 ? 'rank-gold' : index === 1 ? 'rank-silver' : 'rank-bronze'
                const { dreamLevel, currentXp, progressPercent, totalXp } = getDreamProgress(character.points)
                return (
                  <Link
                    to={`/characters/${character.id}`}
                    key={`top-${character.id}`}
                    className={`leaderboard-card ${rankClass}`}
                  >
                    <div className="rank-badge">#{index + 1}</div>
                    <Avatar src={character.avatar} name={character.name} className="leaderboard-avatar" />
                    <div className="leaderboard-info">
                      <h3>{character.name}</h3>
                      <p className="leaderboard-role">{character.title}</p>
                      <div className="leaderboard-level">Dream Level {dreamLevel}</div>
                      <div className="xp-bar-container">
                        <div className="xp-bar-fill" style={{ width: `${progressPercent}%` }}></div>
                      </div>
                      <div className="leaderboard-xp-meta">
                        <span>{currentXp} / {XP_PER_DREAM_LEVEL} XP</span>
                        <span>{totalXp} Total</span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        <div className="characters-grid">
          {characters.map((character) => {
            const { dreamLevel, currentXp, progressPercent, totalXp } = getDreamProgress(character.points)
            return (
              <Link to={`/characters/${character.id}`} key={character.id} className="character-link">
                <Card>
                  <div
                    className="character-cover-section"
                    style={{
                      backgroundImage: character.coverImage ? `url("${character.coverImage}")` : 'none',
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      height: '200px',
                      borderRadius: '8px 8px 0 0',
                      position: 'relative',
                      cursor: character.coverImage ? 'zoom-in' : 'default'
                    }}
                    onClick={(e) => {
                      if (character.coverImage) {
                        e.preventDefault()
                        openLightbox(character.coverImage)
                      }
                    }}
                  >
                    <div className="character-photo-wrapper">
                      <Avatar
                        src={character.avatar}
                        name={character.name}
                        className="character-photo"
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          openLightbox(character.avatar)
                        }}
                      />
                    </div>
                    <div className="character-level-badge" title={`Dream Level ${dreamLevel} (${totalXp} XP)`}>
                      <span className="level-label">DREAM LVL</span>
                      <span className="level-value">{dreamLevel}</span>
                    </div>
                  </div>
                  <h3>{character.name}</h3>
                  <p className="character-role-title">{character.title}</p>
                  <p className="character-bio">
                    {character.bio && character.bio.length > 120
                      ? character.bio.substring(0, 120) + '...'
                      : character.bio}
                  </p>
                  <div className="character-themes">
                    {character.themes.map((theme, index) => (
                      <Badge key={index}>{theme}</Badge>
                    ))}
                  </div>
                  <div className="character-xp-section">
                    <div className="xp-text">
                      <span>Dream Lvl {dreamLevel}</span>
                      <span>{currentXp} / {XP_PER_DREAM_LEVEL} XP</span>
                    </div>
                    <div className="xp-bar-container">
                      <div className="xp-bar-fill" style={{ width: `${progressPercent}%` }}></div>
                    </div>
                  </div>
                  <div className="character-cta" style={{ marginTop: '15px' }}>View profile →</div>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default Characters

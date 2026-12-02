import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-bottom">
          <p>&copy; 2026 DreamWorld. Built with ❤️ by <Link to="/creator">Justice</Link></p>
        </div>
      </div>
    </footer>
  )
}

export default Footer

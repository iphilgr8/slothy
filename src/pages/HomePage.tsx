import { Link } from 'react-router-dom'
import PagePlaceholder from '../components/PagePlaceholder'

export default function HomePage() {
  return (
    <PagePlaceholder title="Hallo!" text="Hier wohnt bald Slothy mit Level und Kommentar.">
      <Link to="/design" className="mt-6 block text-center font-bold text-forest underline underline-offset-4">
        Design-Testseite ansehen
      </Link>
    </PagePlaceholder>
  )
}

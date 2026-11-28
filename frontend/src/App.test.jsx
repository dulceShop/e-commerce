import { render } from '@testing-library/react'
import App from './App'

test("l'application s'affiche sans erreur", () => {
  render(<App />)
})
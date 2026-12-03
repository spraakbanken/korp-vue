import { auth } from "./auth"
import settings from "./config"
import { corpusListing, corpusSelection } from "./corpora/corpusListing"

// Expose controls to browser console
window.korp = {
  auth,
  corpusListing,
  corpusSelection,
  settings,
}

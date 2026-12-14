import { useContext } from 'react'
import AuthContext from './AuthContextStore.js'

function useAuth() {
  return useContext(AuthContext)
}

export default useAuth

import React, { useEffect } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import SignUP from './pages/SignUP'
import Login from './pages/Login'
import ChatWindow from './pages/ChatWindow'
import authService from './Appwrite/auth'
import AuthRoutes from './pages/AuthRoutes'
import { Login as login, Logout } from './redux-store/authslice' // Replace with your actual slice path

const App = () => {
  const dispatch = useDispatch()
const navigate=useNavigate()
  useEffect(() => {
    const checkUserStatus = async () => {
      try {
        const user = await authService.getCurrentUser()
        if (user) {
          dispatch(login({ userData: user }))
          navigate("/window")
        } else {
          dispatch(Logout())
          navigate("/")
        }
      } catch (error) {
        console.error("Auth initialization failed:", error)
        dispatch(Logout())
      }
    }
    checkUserStatus()
  }, [dispatch])

  return (
    <div>
      <Routes>
        <Route 
          path="/" 
          element={
            <AuthRoutes authentication={false}>
              <SignUP />
            </AuthRoutes>
          } 
        />
        <Route 
          path='/login' 
          element={
            <AuthRoutes authentication={false}>
              <Login />
            </AuthRoutes>
          } 
        />
        <Route 
          path='/window' 
          element={
            <AuthRoutes authentication={true}>
              <ChatWindow />
            </AuthRoutes>
          } 
        />
      </Routes>
    </div>
  )
}

export default App
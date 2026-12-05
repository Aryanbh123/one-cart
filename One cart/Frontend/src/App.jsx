import React from 'react'
import { Route, Routes } from 'react-router-dom'
import Registration from './pages/registration'
import Login from './pages/login'
import Home from './pages/home'

function App() {
  return (
    <>
      <Routes>
        <Route path="/signup" element={<Registration/>}/>
        <Route path="/login" element={<Login/>}/>
        <Route path="/" element={<Home/>}/>
      </Routes>
    </>
  )
}

export default App
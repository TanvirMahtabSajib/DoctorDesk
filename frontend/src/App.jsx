import React from 'react'
import { Route, Routes,useLocation } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Contact from './pages/Contact'
import Doctors from './pages/Doctors'
import MyAppointments from './pages/MyAppointments'
import MyProfile from './pages/MyProfile'
import Appointments from './pages/Appointments'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import {ToastContainer,toast} from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import AuthForm from './pages/Login'
import MyPrescriptions from './pages/MyPrescriptions'
const App = () => {
  
  const location = useLocation();
  return (
    <div className="flex flex-col min-h-screen">
      <ToastContainer/>
      <Navbar/>
       <main className="flex-1">
      <Routes>
        <Route path='/' element={<Home/>} />
        <Route path='/about' element={<About/>} />
        <Route path='/contact' element={<Contact/>} />
        <Route path='/doctors' element={<Doctors/>} />
        <Route path='/doctors/:speciality' element={<Doctors/>} />
        <Route
  path="/login"
  element={<AuthForm key={location.key} />}
/>

        <Route path='/my-profile' element={<MyProfile/>} />
        <Route path='/my-appointments' element={<MyAppointments/>} />
        <Route path='/my-prescriptions' element={<MyPrescriptions/>} />
        <Route path='/appointment/:docId' element={<Appointments/>} />




      </Routes></main>
      <Footer/>
    </div>
  )
}

export default App
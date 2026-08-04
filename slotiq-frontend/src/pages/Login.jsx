import { useState } from "react"
import axios from 'axios'
import {useNavigate} from 'react-router-dom'
import api from '../api/axios'
import { useAuth } from "../context/AuthContext"
import './Auth.css'

const Login=()=>{
    const {setUser}=useAuth()

    const [email,setEmail]=useState('')
    const [pwd,setPwd]=useState('')
    const [err,setErr]=useState('')
    const [showPwd,setToggle]=useState(false)
    const navigate=useNavigate()

    
    const handleSubmit=async (e)=>{
        e.preventDefault()
        try{
            const res=await api.post('/auth/login',{email,pwd},{withCredentials:true})
            const me=await api.get('/auth/me')
            setUser(me.data.user)
            navigate('/')
        }
        catch(e){
            console.log(e)
           setErr(e.response?.data?.message || "Something went wrong")

        }
     
    }
    const pwdType=showPwd? "text" : "password"

   return(
    <div className="auth-page">
        <form className="auth-card" onSubmit={handleSubmit}>
            <h1>Login</h1>

            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e)=>setEmail(e.target.value)}/>

            <label htmlFor="pwd">Password</label>
            <input id="pwd" type={pwdType} value={pwd} onChange={(e)=>setPwd(e.target.value)}/>

            <div className="show-pwd-row">
                <input type="checkbox" id="showpwd" checked={showPwd} onChange={()=>setToggle(!showPwd)}/>
                <label htmlFor="showpwd">Show Password</label>
            </div>

            <button type="submit">Submit</button>

            {err && <p className="error-banner">{err}</p>}
        </form>
    </div>
)
}

export default Login
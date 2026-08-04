import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

const Register = () => {
    const [username, setUsername] = useState('')
    const [email, setEmail] = useState('')
    const [pwd, setPwd] = useState('')
    const [showpwd, setToggle] = useState(false)
    const [err, setErr] = useState('')
    const navigate = useNavigate()

    const displayPwd = showpwd ? "text" : "password"



    const handleRegister = async (e) => {
        e.preventDefault()

        try {
            const res = await api.post('/auth/register', { username, email, pwd }, { withCredentials: true })
            setEmail('')
            setPwd('')
            setUsername('')
            navigate('/login')
        }
        catch (e) {
            console.log(e)
            setErr(e.response?.data?.message || "Something went wrong")
        }

    }


    return (
        <div className='auth-page'>

            <form onSubmit={handleRegister} className='auth-card'>
                <h1>Register</h1>

                <label htmlFor='username'>Username</label>
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} id="username"
                    placeholder='Enter your name or nickname' />

                <label htmlFor='email'>Email</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} id="email"
                    placeholder='Enter your email id' />

                <label htmlFor='pwd'>Password</label>
                <input id="pwd" type={displayPwd} value={pwd} onChange={(e) => setPwd(e.target.value)} />

                <div className="show-pwd-row">
                    <input type="checkbox" id="forpwd" checked={showpwd} onChange={() => setToggle(!showpwd)} />
                    <label htmlFor="forpwd">Show Password</label>
                </div>

                <button type="submit">Submit</button>

                {err && <p className="error-banner">{err}</p>}
            </form>
            {err && <p>{err}</p>}
        </div>
    )
}
export default Register
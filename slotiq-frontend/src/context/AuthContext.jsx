import { useState,useEffect,createContext, useContext } from "react";
import api from '../api/axios'

const AuthContext=createContext()

export  function AuthProvider({children}){
    const [user,setUser]=useState(null)
    const [load,isloading]=useState(true)

    useEffect(()=>{
        api.get('/auth/me')
        .then(res=>setUser(res.data.user))
        .catch(res=>setUser(null))
        .finally(()=>isloading(false))
    },[])
    console.log(user)

    return(
        <AuthContext.Provider value={{user,setUser,load}}>
            {children}
        </AuthContext.Provider>
    )
}

export  function useAuth(){
    return useContext(AuthContext)
}
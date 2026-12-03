import { createContext, useContext, useEffect, useRef, useState } from 'react'


const Authcontext=createContext()

export function AuthProvider({children}) {
  const [user,setCurrentUser]=useState(null)
  const [loading,setLoading]=useState(true)
  const [sessionError,setSessionError]=useState(false)
  const [retryCount,setRetryCount]=useState(0)
  const sessionRequest=useRef(null)

  function setUser(nextUser) {
    sessionRequest.current?.abort()
    setCurrentUser(nextUser)
    setSessionError(false)
    setLoading(false)
  }

  function retrySession() {
    setSessionError(false)
    setLoading(true)
    setRetryCount(count=>count+1)
  }

  useEffect(()=>{
    const controller=new AbortController()
    sessionRequest.current=controller
    const checkUser=async function(){
      try {
        const response=await fetch("https://antonpklive.online/v1/api/user/getuser",
          {
            method:"POST",
            credentials:"include",
            signal:controller.signal
          }
        )
        if(controller.signal.aborted) return
        if(response.status===401){
          setCurrentUser(null)
          return
        }
        if(!response.ok) throw new Error("Session check failed")

        const data=await response.json()
        if(!data.data?._id) throw new Error("Invalid session response")
        if(!controller.signal.aborted) setCurrentUser(data.data)
      } catch {
        if(!controller.signal.aborted) setSessionError(true)
      }finally{
        if(!controller.signal.aborted) setLoading(false)
      }
    }

    checkUser()
    return ()=>controller.abort()
  },[retryCount])



  return (
    <Authcontext.Provider
      value={{
       user,
       setUser,
       loading,
       sessionError,
       retrySession
      }}
    >
      {children}
    </Authcontext.Provider>
  )
}

export function useAuth(){
  return useContext(Authcontext)
}

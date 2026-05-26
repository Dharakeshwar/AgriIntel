import { useState } from 'react'
import Navbar  from './Navbar'
import Sidebar from './Sidebar'

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  return (
    <div style={{ display:'flex', height:'100vh', background:'#0a0c08', overflow:'hidden' }}>
      <Sidebar open={sidebarOpen} />
      <div style={{ display:'flex', flexDirection:'column', flex:1, minWidth:0, overflow:'hidden' }}>
        <Navbar onMenuClick={() => setSidebarOpen(o => !o)} />
        <main style={{ flex:1, overflowY:'auto', padding:24 }}>
          {children}
        </main>
      </div>
    </div>
  )
}

import { BrainCircuit, Sun } from 'lucide-react'
import React from 'react'

const Navbar = () => {
  return (
    <nav className='nav flex items-center justify-between px-[15px] h-[60px] bg-[#141414] shadow-lg'>
        <div className="logo flex items-center gap-2">
          <span className="text-2xl font-bold text-white p-0 m-0 ">Codif</span>
            <span className="text-2xl text-purple-500 font-bold -ml-2">y</span>
        </div>
        <div className="items flex items-center gap-4">
            <i className="cursor-pointer transition-all duration-200 hover:text-purple-400 hover:scale-110 p-2 rounded-full hover:bg-purple-500/10">
                <Sun size={30}/>
            </i>
        </div>
    </nav>
  )
}

export default Navbar
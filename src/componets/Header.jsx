import React, { useState } from 'react'
import { Link } from 'react-router-dom'

export const Header = () => {
    const [isOpen,setIsOpen] = useState(false);

  return (
        <>
           <div className=" bg-slate-900 text-slate-100 p-4">
             <div className='container mx-auto flex items-center justify-between '>
                 <h1 className='text-3xl font-bold text-center md:text-left'>MovieMark</h1>

                 {/* mobile */}
                 <button onClick={() => setIsOpen(!isOpen)}
                         className="md:hidden text-2xl">
                   ☰
                 </button>

                  <nav className='hidden md:flex gap-5 justify-end pe-20'>
                    <Link to = "/" className=' hover:text-stone-400 transition-colors duration-200'>Home</Link>
                    <Link to = "/watchlist" className=' hover:text-stone-400 transition-colors duration-200'>Watch List</Link>
                  </nav>
             </div>

             
             {isOpen && (
                  <div className="md:hidden mt-3 flex flex-col gap-2 items-end px-4 pe-10">
                        <Link to="/" onClick={() => setIsOpen(false)} className="hover:text-stone-400 transition-colors">Home</Link>
                        <Link to="/watchlist" onClick={() => setIsOpen(false)} className="hover:text-stone-400 transition-colors">Watch List</Link>
                  </div>    
             )}
           </div>
        </>
  )
}

// src/components/Navbar.jsx
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './ui/Logo'
import { Link, useNavigate } from 'react-router-dom'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const navigate = useNavigate();

  const handleContactClick = (e) => {
    e.preventDefault()
    setFormOpen(true)
    setIsOpen(false) // Close mobile menu if open
  }

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo Only */}
            <a href='/'>
              <div className="flex items-center">
                <Logo />
              </div>
            </a>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8">
              <a href="#product" className="text-gray-700 hover:text-blue-600 font-medium">Get All</a>
              <a href="#features" className="text-gray-700 hover:text-blue-600 font-medium">Features</a>
              <a 
                href="#contact" 
                onClick={handleContactClick}
                className="text-gray-700 hover:text-blue-600 font-medium cursor-pointer"
              >
                Contact
              </a>
            </div>

            {/* Desktop Buttons */}
            <div className="hidden md:flex space-x-4">
              <button 
                onClick={() => navigate("/login")}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium transition-colors duration-200"
              >
                Start Building
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button onClick={() => setIsOpen(!isOpen)} className="text-gray-700">
                {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isOpen && (
            <div className="md:hidden bg-white border-t border-gray-200">
              <div className="px-2 pt-2 pb-3 space-y-1">
                <a href="#product" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md">Get All</a>
                <a href="#features" className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md">Features</a>
                <a 
                  href="#contact" 
                  onClick={handleContactClick}
                  className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md cursor-pointer"
                >
                  Contact
                </a>
                <div className="flex flex-col space-y-2 px-3 pt-4">
                  <a 
                    href="https://ctapp1.netlify.app/login"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 font-medium text-center transition-colors duration-200"
                  >
                    Start Building
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Contact Form Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 sm:p-8">
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 text-xl sm:text-2xl"
              onClick={() => setFormOpen(false)}
            >
              ×
            </button>

            <h2 className="text-xl sm:text-2xl font-bold text-blue-600 text-center mb-4 sm:mb-6 pr-6">
              Get In Touch With Us
            </h2>

            <form className="flex flex-col gap-3 sm:gap-4">
              <input
                type="text"
                placeholder="Your Name"
                className="w-full rounded-lg bg-gray-50 text-gray-800 px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                className="w-full rounded-lg bg-gray-50 text-gray-800 px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
              />
              <input
                type="email"
                placeholder="Email Address"
                className="w-full rounded-lg bg-gray-50 text-gray-800 px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200"
              />
              <textarea
                placeholder="Your Message"
                rows="4"
                className="w-full rounded-lg bg-gray-50 text-gray-800 px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-200 resize-none"
              ></textarea>

              <button
                type="submit"
                className="w-full mt-2 sm:mt-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2 sm:py-3 rounded-lg font-semibold transition shadow-md text-sm sm:text-base"
              >
                Send Message
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar

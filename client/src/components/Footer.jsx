// src/components/Footer.jsx
import Logo from "./ui/Logo"

export default function Footer() {
  return (
    <footer className="bg-white text-gray-600 border-t border-gray-200">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Column 1: Logo + Title */}
          <div className="flex flex-col items-start space-y-3">
            <Logo />
            <p className="text-sm text-gray-600">
              Empowering educational institutions <br /> with cutting-edge
              technology solutions.
            </p>
          </div>

          {/* Column 2: Resources */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Resources</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://jadavpuruniversity.s3-ap-south-1.amazonaws.com/9-2024-13-5058-Terms%20and%20Conditions.pdf"
                  className="text-gray-600 transition hover:text-indigo-600"
                >
                  Terms of Service
                </a>
              </li>
              <li>
                <a
                  href="https://kahantechnologies.com/lander"
                  className="text-gray-600 transition hover:text-indigo-600"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="https://jadavpuruniversity.s3-ap-south-1.amazonaws.com/9-2024-13-5156-Refund%20policy.pdf"
                  className="text-gray-600 transition hover:text-indigo-600"
                >
                  Refund Policy
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Useful Links */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Useful Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://campustechnology.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 transition hover:text-indigo-600"
                >
                  Campus Technology
                </a>
              </li>
              <li>
                <a
                  href="https://ctapp1.netlify.app/login"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-600 transition hover:text-indigo-600"
                >
                  CourseHub
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact Us */}
          <div className="flex flex-col space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Contact Us</h3>
            <p className="text-sm text-gray-600">support@campus.technology</p>
            <p className="text-sm text-gray-600">
              <strong className="text-gray-800">Bengaluru Office:</strong> 2JJJ+56G, Service Rd, HBR
              Layout 4th Block, Bengaluru, Karnataka 560048
            </p>
          </div>
        </div>
        {/* Bottom divider */}
        <div className="mt-12 border-t border-gray-200 pt-4 flex justify-center text-sm text-gray-500">
          <p>© 2025 Campus Technology - All rights reserved</p>
        </div>

      </div>
    </footer>
  )
}

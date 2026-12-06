
import { useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, Recycle, Truck, Clock, ShieldCheck } from 'lucide-react'

function Home() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-white text-gray-900">

      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-gray-100">
        <h1 className="text-2xl font-extrabold text-green-700">
          WasteConnect<span className="text-orange-500">.</span>
        </h1>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium">
          <a href="#how-it-works" className="hover:text-green-700">How It Works</a>
          <a href="#services" className="hover:text-green-700">Services</a>
          <a href="#about" className="hover:text-green-700">About Us</a>
        </div>

        <div className="flex items-center gap-3">
          <button
           onClick={() => navigate('/auth', { state: { mode: 'login' } })}
            className="hidden sm:block text-green-700 font-semibold"
          >
            Sign In
          </button>
          <button
           onClick={() => navigate('/auth', { state: { mode: 'signup', role: 'HOUSEHOLD' } })}
            className="bg-green-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-green-800"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-green-50 px-6 md:px-12 py-20 md:py-28">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">

          <div>
            <span className="inline-block bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              A smarter way to manage waste
            </span>

            <h2 className="text-4xl md:text-6xl font-extrabold leading-tight">
              A Cleaner Accra Starts With <span className="text-green-700">You.</span>
            </h2>

            <p className="mt-6 text-gray-600 text-lg leading-relaxed">
              Connect with available waste collectors in your area.
              Book a collection, find reliable services and take a
              simple step towards a cleaner community.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <button
               onClick={() => navigate('/auth', { state: { mode: 'signup', role: 'HOUSEHOLD' } })}
                className="bg-green-700 text-white px-7 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-green-800"
              >
                Book a Collection <ArrowRight size={18} />
              </button>

              <button
                onClick={() => navigate('/auth', { state: { mode: 'signup', role: 'COLLECTOR' } })}
                className="border border-green-700 text-green-700 px-7 py-4 rounded-xl font-semibold hover:bg-green-100"
              >
                Become a Collector
              </button>
            </div>

            <div className="mt-8 flex items-center gap-2 text-sm text-gray-500">
              <MapPin size={17} className="text-green-700" />
              Serving selected communities across Greater Accra
            </div>
          </div>

          {/* Visual placeholder */}
          <div className="bg-green-200 rounded-3xl min-h-80 md:min-h-[420px] flex flex-col items-center justify-center p-8 text-center">
            <div className="bg-white rounded-full p-8 shadow-sm">
              <Recycle size={76} className="text-green-700" />
            </div>
            <h3 className="mt-6 text-2xl font-bold text-green-900">
              Waste Management Made Simple
            </h3>
            <p className="mt-3 text-green-800 max-w-sm">
              Bringing households and waste collectors together through technology.
            </p>
          </div>

        </div>
      </section>

      {/* Services */}
      <section id="services" className="px-6 md:px-12 py-20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-green-700 font-semibold">OUR SERVICES</p>

          <h2 className="text-3xl md:text-4xl font-bold mt-3">
            Waste Collection, Simplified
          </h2>

          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Whether you need waste collected or provide collection services,
            WasteConnect helps bring the two sides together.
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-12 text-left">

            <div className="border border-gray-200 rounded-2xl p-7 hover:shadow-lg transition">
              <Truck size={32} className="text-green-700" />
              <h3 className="font-bold text-xl mt-5">Household Booking</h3>
              <p className="text-gray-600 mt-3 leading-relaxed">
                Request waste collection from the comfort of your home.
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl p-7 hover:shadow-lg transition">
              <MapPin size={32} className="text-green-700" />
              <h3 className="font-bold text-xl mt-5">Smart Collector Matching</h3>
              <p className="text-gray-600 mt-3 leading-relaxed">
                Get connected with available collectors based on location,
                availability and service requirements.
              </p>
            </div>

            <div className="border border-gray-200 rounded-2xl p-7 hover:shadow-lg transition">
              <ShieldCheck size={32} className="text-green-700" />
              <h3 className="font-bold text-xl mt-5">Reliable Service</h3>
              <p className="text-gray-600 mt-3 leading-relaxed">
                Access a more organised way to request and manage
                household waste collection.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-gray-50 px-6 md:px-12 py-20">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-green-700 font-semibold">HOW IT WORKS</p>

          <h2 className="text-3xl md:text-4xl font-bold mt-3">
            Three Simple Steps
          </h2>

          <div className="grid md:grid-cols-3 gap-10 mt-14">

            <div>
              <div className="mx-auto bg-green-100 text-green-800 w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold">
                01
              </div>
              <h3 className="font-bold text-xl mt-5">Make a Request</h3>
              <p className="text-gray-600 mt-3">
                Enter your location and provide details about the waste
                you need collected.
              </p>
            </div>

            <div>
              <div className="mx-auto bg-green-100 text-green-800 w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold">
                02
              </div>
              <h3 className="font-bold text-xl mt-5">Get Matched</h3>
              <p className="text-gray-600 mt-3">
                Our platform identifies suitable available collectors
                for your request.
              </p>
            </div>

            <div>
              <div className="mx-auto bg-green-100 text-green-800 w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold">
                03
              </div>
              <h3 className="font-bold text-xl mt-5">Get It Collected</h3>
              <p className="text-gray-600 mt-3">
                Connect with your matched collector and manage your
                collection request.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="px-6 md:px-12 py-16 text-center">
        <Clock size={32} className="mx-auto text-green-700" />
        <h2 className="text-3xl font-bold mt-4">
          Making Waste Collection More Accessible
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto mt-4">
          WasteConnect aims to make household waste collection
          easier to access while creating better opportunities
          for independent waste collectors.
        </p>
      </section>

      {/* Footer */}
      <footer className="bg-green-950 text-white px-6 md:px-12 py-8">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between gap-4">
          <h2 className="text-xl font-bold">WasteConnect.</h2>
          <p className="text-green-200 text-sm">
            Connecting communities. Creating cleaner environments.
          </p>
          <p className="text-green-300 text-sm">
            © 2026 WasteConnect
          </p>
        </div>
      </footer>

    </main>
  )
}

export default Home

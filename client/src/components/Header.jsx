const Header = () => {
  return (
    <div className="navbar bg-base-100 shadow-lg">
      <div className="navbar-start">
        <div className="dropdown">
          <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16"></path>
            </svg>
          </div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
            <li>
              <a>Home</a>
            </li>
            <li>
              <a>Bookings</a>
            </li>
            <li>
              <a>Profile</a>
            </li>
            <li>
              <a>Logout</a>
            </li>
          </ul>
        </div>
        <a className="btn btn-ghost text-xl">SalonBook</a>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          <li>
            <a className="btn btn-ghost">Home</a>
          </li>
          <li>
            <a className="btn btn-ghost">Bookings</a>
          </li>
          <li>
            <a className="btn btn-ghost">Profile</a>
          </li>
          <li>
            <a className="btn btn-ghost">Logout</a>
          </li>
        </ul>
      </div>
      <div className="navbar-end">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium">Welcome,{}</span>
          <div className="avatar">
            <div className="w-10 rounded-full">
              <img src="/diverse-user-avatars.png" alt="User Avatar" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header

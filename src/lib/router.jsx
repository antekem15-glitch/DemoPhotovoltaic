import { createContext, useContext, useEffect, useState } from 'react'

const RouterContext = createContext({
  pathname: '/',
  state: null,
  navigate: () => {},
})

export function RouterProvider({ children }) {
  const [location, setLocation] = useState(() => ({
    pathname: window.location.pathname || '/',
    state: window.history.state || null,
  }))

  useEffect(() => {
    const handlePopState = (e) => {
      setLocation({
        pathname: window.location.pathname || '/',
        state: e.state || null,
      })
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (to, options = {}) => {
    const nextState = options.state || null
    window.history.pushState(nextState, '', to)
    setLocation({ pathname: to, state: nextState })
    window.scrollTo(0, 0)
  }

  return (
    <RouterContext.Provider value={{ ...location, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

export function useLocation() {
  const { pathname, state } = useContext(RouterContext)
  return { pathname, state }
}

export function useNavigate() {
  const { navigate } = useContext(RouterContext)
  return navigate
}

export function Link({ to, onClick, children, ...props }) {
  const { navigate } = useContext(RouterContext)

  const handleClick = (e) => {
    onClick?.(e)
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return
    }
    e.preventDefault()
    navigate(to)
  }

  return (
    <a href={to} onClick={handleClick} {...props}>
      {children}
    </a>
  )
}

export function NavLink({ to, end = false, className, onClick, children, ...props }) {
  const { pathname } = useContext(RouterContext)
  const isActive = end ? pathname === to : pathname.startsWith(to)
  const resolvedClass = typeof className === 'function' ? className({ isActive }) : className

  return (
    <Link to={to} onClick={onClick} className={resolvedClass} {...props}>
      {children}
    </Link>
  )
}
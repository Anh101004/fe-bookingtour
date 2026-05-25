import { Outlet } from 'react-router-dom'
import { Navbar, Footer }  from '../common/Navbar'

const PageWrapper = ({ user, setUser, children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar user={user} setUser={setUser} />
    <main className="flex-1 pt-[68px]">
      {children || <Outlet />}
    </main>
    <Footer />
  </div>
)

export default PageWrapper
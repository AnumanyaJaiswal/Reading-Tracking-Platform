import { useState } from 'react'
import Components from './index.js'
import { Route, Routes, Navigate } from 'react-router-dom'
import PublicRoute from './routes/PublicRoute.jsx'
import PrivateRoute from './routes/PrivateRoute.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <Routes>
        <Route
          path='/'
          element={<Components.GetStarted />}
        />
        <Route
          path='/privacy-policy'
          element={<Components.PrivacyPolicy />}
        />
        <Route
          path='/signup'
          element={<PublicRoute><Components.Signup /></PublicRoute>}
        />
        <Route
          path='/login'
          element={<PublicRoute><Components.Login /></PublicRoute>}
        />
        <Route path="/verify-email" element={<Components.VerifyEmail />} />
        <Route path="/forgot-password" element={<Components.ForgotPassword />} />
        <Route path="/reset-password" element={<Components.ResetPassword />} />
        <Route path="/profile" element={<PrivateRoute><Components.ProfileLayout /></PrivateRoute>}>
          <Route
            index
            element={<Navigate to="stats" replace />}
          />
          <Route path="stats" element={<Components.Stats />} />
          <Route path="lists" element={<Components.Lists />} />
          <Route path="reviews" element={<Components.Reviews />} />
          <Route path="clubs" element={<Components.Clubs />} />
        </Route>

        <Route
          path='/home'
          element={<PrivateRoute><Components.Home /></PrivateRoute>}
        />

        <Route
          path='/search'
          element={<PrivateRoute><Components.Search /></PrivateRoute>}
        />

        <Route
          path='/clubs_public'
          element={<PrivateRoute><Components.Clubs_Public /></PrivateRoute>}
        />

        <Route
          path='/books/:id'
          element={<PrivateRoute><Components.BookDetails /></PrivateRoute>}
        />
        <Route
          path='/clubs/:clubId'
          element={<PrivateRoute><Components.ClubDetails /></PrivateRoute>}
        />

        <Route
          path="/clubs/new"
          element={
            <PrivateRoute>
              <Components.CreateClub />
            </PrivateRoute>
          }
        />
        <Route
          path='/clubs/:clubId/members'
          element={<PrivateRoute><Components.ClubMembers /></PrivateRoute>}
        />

      </Routes>

    </>
  )
}

export default App

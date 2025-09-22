import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { Header } from "./componets/Header";
import { Home } from "./pages/Home";
import { Watchlist } from "./pages/Watchlist";


function App() {
  

  return (
    <>
     <Router>
       <Header/>
        <Routes>
          <Route path = "/" element = {<Home/>} />
          <Route path ="/watchlist" element={<Watchlist/>}/>
        </Routes>
     </Router>
    </>
  ) 
}

export default App


// https://api.themoviedb.org/3/search/movie?api_key=57521a8bbb112bd5c6865427f23cb902&query=batman
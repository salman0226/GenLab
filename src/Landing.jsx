import Navbar from "./Navbar";
import HeroPage from "./HeroPage";
import Squares from "./Squares";


function Landing(){
    return(
        <>
        <div className="landing">
            <Navbar></Navbar>
            <HeroPage></HeroPage>
            <Squares></Squares>
        </div>
        </>
    )
}

export default Landing;
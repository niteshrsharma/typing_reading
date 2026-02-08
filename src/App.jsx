import Keys from "./components/keys/Keys";
import Practice from "./components/practice/Practice";
export default function App() {
  return (
    <div style={{width: "calc(100vw - 20px)", padding: "5px"}}>
      <Practice/>
      <Keys/>
    </div>
  );
}
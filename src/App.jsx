import { useState, useEffect } from "react"
import { supabase } from "./lib/supabase"

export default function App() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const [score, setScore] = useState("")
  const [scores, setScores] = useState([])

  const [drawNumbers, setDrawNumbers] = useState([])
  const [result, setResult] = useState("")

  const [history, setHistory] = useState([])
  const [leaderboard, setLeaderboard] = useState([])

  // ================= AUTH =================
  const handleLogin = async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) alert(error.message)
    else {
      setUser(data.user)
      fetchHistory(data.user.id)
      fetchLeaderboard()
    }
  }

  const handleSignup = async () => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    if (error) alert(error.message)
    else alert("Signup successful 🎉")
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  // ================= ADD SCORE =================
  const addScore = () => {
    if (score < 1 || score > 45) {
      alert("Score must be 1–45")
      return
    }

    if (scores.length >= 5) {
      alert("Max 5 numbers allowed")
      return
    }

    setScores([...scores, Number(score)])
    setScore("")
  }

  // ================= DRAW =================
  const runDraw = async () => {
    if (scores.length !== 5) {
      alert("Enter exactly 5 numbers")
      return
    }

    let draw = []
    while (draw.length < 5) {
      let num = Math.floor(Math.random() * 45) + 1
      if (!draw.includes(num)) draw.push(num)
    }

    setDrawNumbers(draw)

    let match = scores.filter((s) => draw.includes(s)).length
    let res = match >= 2 ? "WIN 🎉" : "LOSE ❌"

    setResult(`${res} | Matches: ${match}`)

    // SAVE TO DATABASE
    await supabase.from("scores").insert([
      {
        user_id: user.id,
        user_numbers: scores,
        draw_numbers: draw,
        matches: match,
        result: res,
      },
    ])

    fetchHistory(user.id)
    fetchLeaderboard()
    setScores([])
  }

  // ================= HISTORY =================
  const fetchHistory = async (userId) => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })

    setHistory(data || [])
  }

  // ================= LEADERBOARD =================
  const fetchLeaderboard = async () => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .order("matches", { ascending: false })
      .limit(5)

    setLeaderboard(data || [])
  }

  // ================= SESSION =================
  useEffect(() => {
    const getSession = async () => {
      const { data } = await supabase.auth.getSession()
      if (data.session) {
        setUser(data.session.user)
        fetchHistory(data.session.user.id)
        fetchLeaderboard()
      }
    }
    getSession()
  }, [])

  // ================= DASHBOARD =================
  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black to-gray-900 text-white flex justify-center p-6">
        <div className="max-w-xl w-full bg-white/10 backdrop-blur-lg p-6 rounded-2xl shadow-lg">

          <h1 className="text-2xl font-bold mb-4 text-center">🏌️ Golf Dashboard</h1>

          {/* INPUT */}
          <div className="flex gap-2">
            <input
              type="number"
              value={score}
              onChange={(e) => setScore(e.target.value)}
              placeholder="Enter number (1–45)"
              className="p-2 text-black rounded w-full"
            />
            <button onClick={addScore} className="bg-green-500 px-4 py-2 rounded">
              Add
            </button>
          </div>

          {/* NUMBERS */}
          <div className="mt-4">
            <h2>Your Numbers:</h2>
            <div className="flex gap-2 mt-2">
              {scores.map((s, i) => (
                <span key={i} className="bg-gray-700 px-3 py-1 rounded">
                  {s}
                </span>
              ))}
            </div>
          </div>

          {/* DRAW */}
          <button
            onClick={runDraw}
            className="mt-6 w-full bg-yellow-500 py-2 rounded font-bold"
          >
            Run Draw 🎯
          </button>

          {/* RESULT */}
          {drawNumbers.length > 0 && (
            <div className="mt-4">
              <h2>Draw Numbers:</h2>

              <div className="flex gap-2 mt-2">
                {drawNumbers.map((n, i) => (
                  <span
                    key={i}
                    className={`px-3 py-1 rounded ${
                      scores.includes(n) ? "bg-green-500" : "bg-blue-500"
                    }`}
                  >
                    {n}
                  </span>
                ))}
              </div>

              <p className="mt-4 text-lg font-bold">{result}</p>
            </div>
          )}

          {/* HISTORY */}
          <div className="mt-6">
            <h2 className="font-bold">History:</h2>
            {history.slice(0, 5).map((h, i) => (
              <div key={i} className="text-sm mt-2 bg-white/10 p-2 rounded">
                <div>Numbers: {h.user_numbers.join(", ")}</div>
                <div>Draw: {h.draw_numbers.join(", ")}</div>
                <div>Matches: {h.matches}</div>
                <div>Result: {h.result}</div>
              </div>
            ))}
          </div>

          {/* LEADERBOARD */}
          <div className="mt-6">
            <h2 className="font-bold text-lg">🏆 Leaderboard</h2>

            {leaderboard.map((item, i) => (
              <div key={i} className="mt-2 bg-yellow-900/40 p-2 rounded">
                <div>Rank #{i + 1}</div>
                <div>Matches: {item.matches}</div>
                <div>Result: {item.result}</div>
              </div>
            ))}
          </div>

          {/* LOGOUT */}
          <button
            onClick={handleLogout}
            className="mt-6 w-full bg-red-500 py-2 rounded"
          >
            Logout
          </button>

        </div>
      </div>
    )
  }

  // ================= LOGIN =================
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black to-gray-900 text-white">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl w-[350px]">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Golf Platform ⛳
        </h1>

        <input
          type="email"
          placeholder="Email"
          className="w-full mb-4 p-3 rounded-lg bg-black/30 border border-gray-600"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="w-full mb-4 p-3 rounded-lg bg-black/30 border border-gray-600"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={handleLogin} className="w-full bg-green-500 p-3 rounded-lg">
          Login
        </button>

        <button onClick={handleSignup} className="w-full mt-3 bg-blue-500 p-3 rounded-lg">
          Signup
        </button>
      </div>
    </div>
  )
}
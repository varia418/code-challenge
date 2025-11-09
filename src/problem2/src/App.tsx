function App() {

  return (
    <div className='container mx-auto bg-slate-500 flex flex-col items-center min-h-screen p-4'>
        <h1>Token Swap</h1>
        <form>
            <div>
                <label>From</label>
                <div>
                    <input type="number" placeholder='0.0' />
                    <select>
                        <option>ETH</option>
                        <option>DAI</option>
                        <option>USDC</option>
                    </select>
                </div>
            </div>
            <div>
                <label>To</label>
                <div>
                    <input type="number" placeholder='0.0' />
                    <select>
                        <option>ETH</option>
                        <option>DAI</option>
                        <option>USDC</option>
                    </select>
                </div>
            </div>
            <button type="submit">Confirm Swap</button>
        </form>
    </div>
  )
}

export default App

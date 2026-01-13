const express = require('express')
const path = require('path')
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')

const app = express()
app.use(express.json())
const dbpath = path.join(__dirname, 'cricketTeam.db')
let db = null

const initializingDBandServer = async () => {
  try {
    db = await open({
      filename: dbpath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('server Running at http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}
initializingDBandServer()
module.exports = app

//API-1 get method
app.get('/players/', async (request, response) => {
  const getplayersQuery = `
  select *
  from cricket_team;`
  const playersobj = await db.all(getplayersQuery)
  const playersList = playersobj => {
    return {
      playerId: playersobj.player_id,
      playerName: playersobj.player_name,
      jerseyNumber: playersobj.jersey_number,
      role: playersobj.role,
    }
  }

  response.send(playersobj.map(eachMovie => playersList(eachMovie)))
})

//API -2 post method
app.post('/players/', async (request, response) => {
  const playerDetail = request.body
  const {playerName, jerseyNumber, role} = playerDetail
  const addplayerQuery = `
  insert into 
  cricket_team(player_name,jersey_number,role)
  values(
    '${playerName}',${jerseyNumber},'${role}');`

  const dbResponse = await db.run(addplayerQuery)
  const playerId = dbResponse.lastID
  response.send('Player Added to Team')
})

//API-3
app.get('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const getplayerQuery = `
  select  *
  from cricket_team
  where player_id=${playerId};`
  const playerDetail = await db.get(getplayerQuery)
  const result = playerDetail => {
    return {
      playerId: playerDetail.player_id,
      playerName: playerDetail.player_name,
      jerseyNumber: playerDetail.jersey_number,
      role: playerDetail.role,
    }
  }
  response.send(result(playerDetail))
})

//API-4 put method
app.put('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const playerDetail = request.body
  const {playerName, jerseyNumber, role} = playerDetail
  const updateQuery = `
  update cricket_team
  set 
     player_id=${playerId},
     player_name='${playerName}',
     jersey_number='${jerseyNumber}',
     role='${role}'
  where player_id=${playerId};`
  await db.run(updateQuery)

  response.send('Player Details Updated')
})

//API-5 delete method

app.delete('/players/:playerId/', async (request, response) => {
  const {playerId} = request.params
  const deleteQuery = `
  delete 
  from cricket_team
  where player_id=${playerId};`
  await db.run(deleteQuery)
  response.send('Player Removed')
})

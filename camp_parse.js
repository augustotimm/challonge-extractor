fs = require('fs');
var parser = require('xml2json');

const senseiText = "3 Dan+"
fs.readFile( './camp3.svg', function(err, data) {
    var campJson = parser.toJson(data, {object: true});
    const brackets = campJson.svg.svg[1].svg.g.g
    const matches = brackets.map(getMatches)
    
    const summary = {}
    for(const match of matches){
        if(!match) {
            continue
        }
        if(!summary[match.participant1.name]) {
            summary[match.participant1.name] = {
                score: match.participant1.score,
                wins: match.participant1.winner? 1 : 0,
                name: match.participant1.name,
                senseiScore:isSenseiSlayer(match.participant1, match.participant2)? match.participant1.score: 0
            }
        } else {
            summary[match.participant1.name].score += match.participant1.score
            summary[match.participant1.name].wins +=  match.participant1.winner? 1 : 0
            summary[match.participant1.name].senseiScore += isSenseiSlayer(match.participant1, match.participant2)?  match.participant1.score: 0

        }

        if(!summary[match.participant2.name]) {
            summary[match.participant2.name] = {
                score: match.participant2.score,
                wins: match.participant2.winner? 1 : 0,
                name: match.participant2.name,
                senseiScore:isSenseiSlayer(match.participant2, match.participant1)? match.participant2.score: 0
            }
        } else {
            summary[match.participant2.name].score += match.participant2.score
            summary[match.participant2.name].wins +=  match.participant2.winner? 1 : 0
            summary[match.participant2.name].senseiScore += isSenseiSlayer(match.participant2, match.participant1)?  match.participant2.score: 0

        }
    };
    const summaryArray = []
    for(const participant of Object.keys(summary)) {
        summaryArray.push(summary[participant])
    }

    summaryArray.sort((a, b) => {
       return b.senseiScore - a.senseiScore
    })
    console.log(`Sensei Slayer: ${JSON.stringify(summaryArray[0])}`)
 });

 function isSenseiSlayer(participant1, participant2) {
   return !participant1.name.includes(senseiText) && participant2.name.includes(senseiText)
 }

 function getMatches(match) {
        if(!match.class.includes("match ")){
            return 
        }
        const participant1 = getParticipant(match.g.svg[0])
        const participant2 = getParticipant(match.g.svg[1])
        return {
            participant1,
            participant2
        }
    }


function getParticipant(participant) {
    let score
    let name
    let winner = false
    for(const element of participant.text) {
        if(element.class.includes("winner")){
            winner = true
        }
        if(element.class.includes("match--player-score ")) {
            score = parseInt(element.$t)
        }
        if(element.class.includes("match--player-name ")) {
            name = element.$t
        }
    }
    return {
        name,
        score,
        winner
    }
}
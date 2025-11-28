const fs = require('fs');
const parser = require('xml2json');

const senseiText = "3 Dan+";

// Função principal para processar o torneio
function processTournament() {
    fs.readFile('./camp3.svg', function(err, data) {
        if (err) {
            console.error('Erro ao ler o arquivo:', err);
            return;
        }
        
        const campJson = parser.toJson(data, {object: true});
        const brackets = campJson.svg.svg[1].svg.g.g;
        const matches = brackets.map(getMatches).filter(match => match !== undefined);
        
        const summary = processMatches(matches);
        displayRankings(summary);
    });
}

// Processar todas as partidas e criar summary
function processMatches(matches) {
    const summary = {};
    
    for (const match of matches) {
        processParticipant(summary, match.participant1, match.participant2);
        processParticipant(summary, match.participant2, match.participant1);
    }
    
    return summary;
}

// Processar um participante individual
function processParticipant(summary, participant, opponent) {
    if (!summary[participant.name]) {
        summary[participant.name] = createNewParticipant(participant, opponent);
    } else {
        updateParticipant(summary[participant.name], participant, opponent);
    }
}

// Criar novo participante no summary
function createNewParticipant(participant, opponent) {
    return {
        name: participant.name,
        totalScore: participant.score,
        wins: participant.winner ? 1 : 0,
        losses: participant.winner ? 0 : 1,
        senseiScore: isSenseiSlayer(participant, opponent) ? participant.score : 0,
        senseiWins: isSenseiSlayer(participant, opponent) && participant.winner ? 1 : 0,
        matches: 1
    };
}

// Atualizar participante existente
function updateParticipant(existing, participant, opponent) {
    existing.totalScore += participant.score;
    existing.wins += participant.winner ? 1 : 0;
    existing.losses += participant.winner ? 0 : 1;
    existing.senseiScore += isSenseiSlayer(participant, opponent) ? participant.score : 0;
    existing.senseiWins += isSenseiSlayer(participant, opponent) && participant.winner ? 1 : 0;
    existing.matches += 1;
}

// Exibir todos os rankings
function displayRankings(summary) {
    const participants = Object.values(summary);
    
    console.log('\n=== RANKING GERAL ===');
    console.log('Total de participantes:', participants.length);
    
    // Ranking por Score Total
    console.log('\n🏆 TOP SCORERS (Pontuação Total):');
    participants.sort((a, b) => b.totalScore - a.totalScore);
    displayRanking(participants, 'totalScore', 10);
    
    // Ranking por Vitórias
    console.log('\n🥇 TOP VITORIOSOS (Mais vitórias):');
    participants.sort((a, b) => b.wins - a.wins || b.totalScore - a.totalScore);
    displayRanking(participants, 'wins', 10);
    
    // Ranking Sensei Slayer (Score)
    console.log('\n⚔️ TOP SENSEI SLAYERS (Pontuação vs Senseis):');
    participants.sort((a, b) => b.senseiScore - a.senseiScore || b.totalScore - a.totalScore);
    displayRanking(participants, 'senseiScore', 10);
    
    // Ranking Sensei Slayer (Vitórias)
    console.log('\n👑 TOP SENSEI SLAYERS (Vitórias vs Senseis):');
    participants.sort((a, b) => b.senseiWins - a.senseiWins || b.senseiScore - a.senseiScore);
    displayRanking(participants, 'senseiWins', 10);
    
    // Lista completa com estatísticas
    console.log('\n📊 LISTA COMPLETA DE PARTICIPANTES:');
    participants.forEach((player, index) => {
        console.log(`${index + 1}. ${player.name} - Score: ${player.totalScore}, W:${player.wins}/L:${player.losses}, Sensei: ${player.senseiScore} (${player.senseiWins}W)`);
    });
}

// Exibir um ranking específico
function displayRanking(participants, stat, limit) {
    participants.slice(0, limit).forEach((player, index) => {
        const value = player[stat];
        const emoji = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '🏅';
        console.log(`${emoji} ${index + 1}. ${player.name} - ${getStatLabel(stat)}: ${value}`);
    });
}

// Obter label para cada estatística
function getStatLabel(stat) {
    const labels = {
        totalScore: 'Pontos',
        wins: 'Vitórias',
        senseiScore: 'Pontos Sensei',
        senseiWins: 'Vitórias Sensei'
    };
    return labels[stat] || stat;
}

function isSenseiSlayer(participant1, participant2) {
    return !participant1.name.includes(senseiText) && participant2.name.includes(senseiText);
}

function getMatches(match) {
    if (!match.class || !match.class.includes("match ")) {
        return;
    }
    const participant1 = getParticipant(match.g.svg[0]);
    const participant2 = getParticipant(match.g.svg[1]);
    return {
        participant1,
        participant2
    };
}

function getParticipant(participant) {
    let score = 0;
    let name = 'Unknown';
    let winner = false;
    
    for (const element of participant.text) {
        if (element.class && element.class.includes("winner")) {
            winner = true;
        }
        if (element.class && element.class.includes("match--player-score ")) {
            score = parseInt(element.$t) || 0;
        }
        if (element.class && element.class.includes("match--player-name ")) {
            name = element.$t || 'Unknown';
        }
    }
    
    return {
        name,
        score,
        winner
    };
}

// Iniciar o processamento
processTournament();
import postgres from 'postgres';

import { decimalMinutesToMinSec } from './lib.js';
import { getAPITokens } from './auth.js';
import { getAthleteActivities } from './requests.js';

const sql = postgres({
  host: 'localhost',
  port: 5432,
  database: 'strava',
  username: 'postgres',
});

const oldAPITokens = (await sql`SELECT * from api_tokens;`)[0];

const accessToken = await getAPITokens(sql, oldAPITokens.refresh_token);
const activities = await getAthleteActivities(accessToken);

let chartData = { dates: [], avgTimePerKM: [], avgHeartrate: [], avgSpeed: [] };
// activities.forEach(activity => {
//   chartData.dates.push(activity.start_date)

//   chartData.avgTimes.push(1 / ((activity.distance / activity.moving_time * 3.6) / 60))

//   if (activity.has_heartrate) {
//     chartData.avgHeartrate.push(activity.average_heartrate)
//   } else {
//     chartData.avgHeartrate.push(null)
//   }
//   console.log(chartData)
// });

for (let i = activities.length - 1; i >= 0; i--) {

  const activity = activities[i];

  chartData.dates.push(activity.start_date);

  chartData.avgSpeed.push((activity.average_speed) * 3.6);
  chartData.avgTimePerKM.push(1 / ((activity.distance / activity.moving_time * 3.6) / 60));

  if (activity.has_heartrate) {
    chartData.avgHeartrate.push(activity.average_heartrate);
  } else {
    chartData.avgHeartrate.push(null);
  }
}



import express from 'express';
import { Chart } from 'chart.js/auto';
import { createCanvas } from 'canvas';

const app = express();
const port = 3000;

// Serve chart as image endpoint
app.get('/charts', (req, res) => {
  try {
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');

    let chart = undefined;
    switch (req.query.chartName) {
      case "avgTimePerKM":
        chart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: chartData.dates,
            datasets: [{
              label: 'Average time per KM',
              data: chartData.avgTimePerKM,
              backgroundColor: 'rgba(255, 255, 255, 1)',
              borderColor: 'rgba(7, 172, 158, 1)'
            }]
          },
        });
        break;
      case "avgSpeed":
        chart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: chartData.dates,
            datasets: [{
              label: 'Average speed',
              data: chartData.avgSpeed,
              backgroundColor: 'rgba(255, 255, 255, 1)',
              borderColor: 'rgba(255, 0, 255, 1)'
            }]
          }
        });
      default:
        break;
    }

    // Set response headers
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', 'inline; filename="chart.png"');

    // Send image buffer
    const buffer = canvas.toBuffer('image/png');
    res.send(buffer);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve HTML page with chart
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'dashboard.html'));
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
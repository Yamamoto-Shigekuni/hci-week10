const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'submissions.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets from the root workspace directory
app.use(express.static(__dirname));

/**
 * API Endpoint: Save Diagnostic Intent
 * POST /api/diagnostic
 */
app.post('/api/diagnostic', (req, res) => {
  const { name, role, email, funding, painPoints, detail } = req.body;

  // Basic Input Validation
  if (!name || !role || !email || !funding || !detail) {
    return res.status(400).json({
      success: false,
      error: 'Missing required parameters. Ensure name, role, email, funding, and detail are provided.'
    });
  }

  try {
    // 1. Read existing database
    let submissions = [];
    if (fs.existsSync(DB_FILE)) {
      const rawData = fs.readFileSync(DB_FILE, 'utf8');
      if (rawData.trim()) {
        try {
          submissions = JSON.parse(rawData);
        } catch (e) {
          console.error('Error parsing submissions.json database, resetting container:', e);
          submissions = [];
        }
      }
    }

    // 2. Build new record
    const newRecord = {
      id: submissions.length > 0 ? submissions[submissions.length - 1].id + 1 : 1001,
      name,
      role,
      email,
      funding,
      painPoints: Array.isArray(painPoints) ? painPoints : [],
      detail,
      timestamp: new Date().toISOString()
    };

    // 3. Append and save
    submissions.push(newRecord);
    fs.writeFileSync(DB_FILE, JSON.stringify(submissions, null, 2), 'utf8');

    console.log(`[DH_Server] Successful telemetry sync. Saved record ID: ${newRecord.id} for ${email}`);
    
    // 4. Return success response
    return res.status(200).json({
      success: true,
      message: 'Intent captured and stored successfully.',
      record: newRecord
    });

  } catch (error) {
    console.error('[DH_Server] Internal file storage database error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to write diagnostic record to local JSON storage.'
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`[DH_Server] Server listening at: http://localhost:${PORT}`);
  console.log(`[DH_Server] Flat-file database path: ${DB_FILE}`);
  console.log(`=======================================================`);
});

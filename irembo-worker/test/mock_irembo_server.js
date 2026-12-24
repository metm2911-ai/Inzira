"use strict";

const http = require("node:http");

// Local mock of the researched provisional-test field flow. It exists only to
// test selector execution without sending any data to the real Irembo site.
const PAGE = `<!doctype html>
<html><head><meta charset="utf-8"><title>Mock Irembo</title></head>
<body>
  <h1>Registration for driving test - provisional (mock)</h1>
  <form id="irembo-form">
    <label for="nid">National ID</label><input id="nid" maxlength="16">
    <label for="lang">Exam language</label>
    <select id="lang"><option value="rw">Kinyarwanda</option><option value="en">English</option><option value="fr">Français</option></select>
    <label for="mode">Test mode</label>
    <select id="mode"><option value="computer">Computer</option><option value="paper">Paper</option></select>
    <label for="district">District</label><input id="district">
    <label for="center">Test center</label><input id="center">
    <label for="date">Date</label><input id="date" type="date">
    <label for="time">Time range</label>
    <select id="time"><option value="any">Any</option><option value="morning">Morning</option><option value="afternoon">Afternoon</option></select>
    <label for="phone">Phone number</label><input id="phone">
    <label for="email">Email address</label><input id="email" type="email">
    <label><input id="confirm" type="checkbox"> I confirm these details</label>
    <button id="submit" type="submit">Submit</button>
  </form>
  <section id="result" hidden>
    <div id="billing">88.1234567890</div>
    <div id="instructions">Pay RWF 5,000 on Irembo before 8 hours.</div>
  </section>
  <script>
    document.getElementById("irembo-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var nid = document.getElementById("nid").value;
      if (!/^[0-9]{16}$/.test(nid)) { document.getElementById("nid").value = "INVALID"; return; }
      if (!document.getElementById("confirm").checked) return;
      document.getElementById("result").hidden = false;
    });
  </script>
</body></html>`;

function createMockServer() {
  return http.createServer((req, res) => {
    if (req.url === "/mock-irembo") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(PAGE);
      return;
    }
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("not found");
  });
}

function startMockIrembo() {
  const server = createMockServer();
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

module.exports = { startMockIrembo };

if (require.main === module) {
  startMockIrembo().then(({ baseUrl }) => console.log("Mock Irembo at " + baseUrl + "/mock-irembo"));
}

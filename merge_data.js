const fs = require('fs');

function extractData(html) {
    const match = html.match(/let\s+DATA\s*=\s*(\[[\s\S]*?\]);\s*let\s+map/);
    if (!match) {
        console.log("Could not find DATA pattern.");
        return null;
    }
    // We can safely eval the array string since it's just our own data structure
    return eval(match[1]);
}

const localHtml = fs.readFileSync('index.html', 'utf8');
const remoteHtml = fs.readFileSync('temp_website.html', 'utf8');

const localData = extractData(localHtml);
const remoteData = extractData(remoteHtml);

if (!localData || !remoteData) {
    console.error("Failed to extract data from one or both files.");
    process.exit(1);
}

let totalUpdatedAreas = 0;

remoteData.forEach(remoteBranch => {
    // Find matching branch based on id, or center name
    const localBranch = localData.find(b => b.id === remoteBranch.id || b.center === remoteBranch.center);
    if (localBranch) {
        const localAreasSet = new Set(localBranch.areas);
        let addedToBranch = 0;
        remoteBranch.areas.forEach(a => {
            if (!localAreasSet.has(a)) {
                localBranch.areas.push(a);
                addedToBranch++;
                totalUpdatedAreas++;
            }
        });
        if (addedToBranch > 0) {
            localBranch.areas.sort((a, b) => a.localeCompare(b));
            console.log(`Added ${addedToBranch} areas to ${localBranch.center}`);
        }
    } else {
        console.log(`Found new branch in remote: ${remoteBranch.center}. Adding it.`);
        localData.push(remoteBranch);
        totalUpdatedAreas += remoteBranch.areas.length;
    }
});

console.log(`\nTotal new areas/data added: ${totalUpdatedAreas}`);

// Now we replace the DATA object in localHtml with the new one.
// Instead of full replace right away, let's just write the new JSON string. We can manually insert it or script it.
// We'll script it directly to make things easier, but keep the exact formatting for single lines if possible? 
// No, the formatting doesn't strictly matter as long as it's valid JS. Let's format it beautifully.

let newDataString = 'let DATA = [\n';
localData.forEach((b, i) => {
    const isLast = i === localData.length - 1;
    newDataString += `      { id: ${b.id}, center: "${b.center}", soldTo: "${b.soldTo || ''}", workCenter: "${b.workCenter || ''}", city: "${b.city}", province: "${b.province}", areas: ${JSON.stringify(b.areas)} }${isLast ? '' : ','}\n`;
});
newDataString += '    ];';

// Let's replace it in the HTML
const newHtml = localHtml.replace(/let\s+DATA\s*=\s*\[[\s\S]*?\];/, newDataString);
fs.writeFileSync('index.html', newHtml);
console.log("Updated index.html directly.");

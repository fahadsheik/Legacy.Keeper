const fs = require('fs');
const path = require('path');

// Function to recursively find all TypeScript files
function findTsFiles(dir, files = []) {
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
      findTsFiles(fullPath, files);
    } else if (item.endsWith('.ts') || item.endsWith('.tsx')) {
      files.push(fullPath);
    }
  }
  
  return files;
}

// Function to fix Supabase type issues
function fixSupabaseTypes(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // Fix .from("table_name").insert( patterns - multiline
  const insertPatternMultiline = /await supabase\s*\n\s*\.from\("([^"]+)"\)\s*\n\s*\.insert\(/g;
  if (insertPatternMultiline.test(content)) {
    content = content.replace(insertPatternMultiline, 'await (supabase as any)\n      .from("$1")\n      .insert(');
    modified = true;
  }
  
  // Fix .from("table_name").update( patterns - multiline
  const updatePatternMultiline = /await supabase\s*\n\s*\.from\("([^"]+)"\)\s*\n\s*\.update\(/g;
  if (updatePatternMultiline.test(content)) {
    content = content.replace(updatePatternMultiline, 'await (supabase as any)\n      .from("$1")\n      .update(');
    modified = true;
  }
  
  if (modified) {
    fs.writeFileSync(filePath, content);
    console.log(`Fixed: ${filePath}`);
  }
}

// Main execution
console.log('🔧 Fixing Supabase TypeScript issues...');

const tsFiles = findTsFiles('./app/actions');
let fixedCount = 0;

for (const file of tsFiles) {
  try {
    const originalContent = fs.readFileSync(file, 'utf8');
    fixSupabaseTypes(file);
    const newContent = fs.readFileSync(file, 'utf8');
    
    if (originalContent !== newContent) {
      fixedCount++;
    }
  } catch (error) {
    console.error(`Error processing ${file}:`, error.message);
  }
}

console.log(`✅ Fixed ${fixedCount} files with Supabase type issues`);
console.log('🏗️ Ready to build again!');
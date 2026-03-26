import { useState, useEffect } from 'react';
import { Settings, Copy, Code2, Download, Zap, RefreshCw, Check } from 'lucide-react';
import './index.css';

// Core logic for converting JSON to C# properties
function convertJsonToCSharp(jsonString: string, rootClassName: string = 'RootObject', useProperties: boolean = true): string {
  try {
    const obj = JSON.parse(jsonString);
    if (typeof obj !== 'object' || obj === null) {
      if (Array.isArray(obj)) {
          // Wrap arrays so they can be processed
          return convertJsonToCSharp(`{"items": ${jsonString}}`, rootClassName, useProperties);
      }
      return '// Error: Input is not a valid JSON object.';
    }

    const classes = new Map<string, string>();

    function parseObject(objToParse: any, className: string) {
      if (classes.has(className)) return;
      
      let classDef = `public class ${className}\n{\n`;
      
      for (const key in objToParse) {
        if (Object.prototype.hasOwnProperty.call(objToParse, key)) {
          const value = objToParse[key];
          const csharpType = getCSharpType(value, key);
          const propName = capitalizeFirstLetter(key);
          
          classDef += `    [JsonPropertyName("${key}")]\n`;
          if (useProperties) {
            classDef += `    public ${csharpType} ${propName} { get; set; }\n\n`;
          } else {
            classDef += `    public ${csharpType} ${propName};\n\n`;
          }
        }
      }
      classDef += `}\n`;
      classes.set(className, classDef);
    }

    function getCSharpType(val: any, key: string): string {
      if (val === null) return 'object';
      const type = typeof val;
      if (type === 'string') return 'string';
      if (type === 'number') {
        return Number.isInteger(val) ? 'int' : 'double';
      }
      if (type === 'boolean') return 'bool';
      if (Array.isArray(val)) {
        if (val.length === 0) return 'List<object>';
        const firstType = getCSharpType(val[0], key);
        return `List<${firstType}>`;
      }
      if (type === 'object') {
        const nestedClassName = capitalizeFirstLetter(key) + 'Class';
        parseObject(val, nestedClassName);
        return nestedClassName;
      }
      return 'object';
    }

    function capitalizeFirstLetter(val: string) {
      return val.charAt(0).toUpperCase() + val.slice(1);
    }

    parseObject(obj, rootClassName);

    let finalOutput = 'using System;\nusing System.Collections.Generic;\nusing System.Text.Json.Serialization;\n\nnamespace Json2CSharp\n{\n';
    
    // Reverse Map to put Root Class at the top or bottom depending on preference
    Array.from(classes.values()).forEach(c => {
      finalOutput += c.split('\n').map(line => line ? `    ${line}` : line).join('\n') + '\n';
    });
    
    finalOutput += '}\n';

    return finalOutput;
  } catch (e: any) {
    throw new Error('Invalid JSON: ' + e.message);
  }
}

function App() {
  const [jsonInput, setJsonInput] = useState<string>('{\n  "id": 1,\n  "name": "Passive Income Empire",\n  "isActive": true,\n  "tags": ["saas", "money"],\n  "metadata": {\n    "version": 1.0,\n    "framework": "React"\n  }\n}');
  const [csharpOutput, setCsharpOutput] = useState<string>('');
  const [rootClass, setRootClass] = useState<string>('RootObject');
  const [useProperties, setUseProperties] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  useEffect(() => {
    generateCSharp();
  }, [jsonInput, rootClass, useProperties]);

  const generateCSharp = () => {
    setErrorStatus(null);
    if (!jsonInput.trim()) {
      setCsharpOutput('');
      return;
    }
    try {
      const result = convertJsonToCSharp(jsonInput, rootClass || 'RootObject', useProperties);
      setCsharpOutput(result);
    } catch (e: any) {
      setErrorStatus(e.message);
      setCsharpOutput('// Fix the JSON errors to see the generated C# classes.');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(csharpOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([csharpOutput], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${rootClass || 'RootObject'}.cs`;
    document.body.appendChild(element); // Required for this to work in FireFox
    element.click();
  };

  return (
    <>
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      
      <div className="app-container">
        <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1>JSONify C#</h1>
            <p className="subtitle">The fastest, prettiest way to convert JSON to C# data models for Unity & .NET</p>
          </div>
          <div>
            <a href="https://buymeacoffee.com" target="_blank" rel="noreferrer" className="btn btn-accent" style={{ textDecoration: 'none' }}>
              <Zap size={18} /> Sponsor Tool
            </a>
          </div>
        </header>

        {errorStatus && (
          <div className="status-banner error">
            <Zap size={18} /> {errorStatus}
          </div>
        )}

        {copied && (
          <div className="status-banner">
            <Check size={18} /> Code copied to clipboard successfully!
          </div>
        )}

        <div className="workspace">
          {/* Input Area */}
          <div className="glass-panel">
            <div className="toolbar">
              <div className="toolbar-group">
                <Code2 size={20} className="text-primary" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>JSON Input</h2>
              </div>
              <div className="toolbar-group">
                <button className="btn btn-secondary" onClick={() => setJsonInput('')} title="Clear Input">
                  <RefreshCw size={16} />
                </button>
              </div>
            </div>
            
            <textarea 
              className="code-area"
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder="Paste your JSON here..."
              spellCheck="false"
            />
          </div>

          {/* Output Area */}
          <div className="glass-panel">
            <div className="toolbar">
              <div className="toolbar-group">
                <Settings size={20} className="text-primary" />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600 }}>C# Configuration</h2>
              </div>
            </div>

            <div className="toolbar" style={{ marginBottom: '24px' }}>
              <div className="toolbar-group">
                <input 
                  type="text" 
                  value={rootClass} 
                  onChange={(e) => setRootClass(e.target.value)}
                  style={{
                    background: 'rgba(0,0,0,0.2)', 
                    border: '1px solid var(--glass-border)',
                    color: 'white',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    fontFamily: 'Fira Code',
                    width: '180px'
                  }}
                  title="Root Class Name"
                  placeholder="RootObject"
                />
                <label className="config-label">
                  <input 
                    type="checkbox" 
                    checked={useProperties} 
                    onChange={(e) => setUseProperties(e.target.checked)} 
                  />
                  Use Properties `get; set;`
                </label>
              </div>
            </div>

            <textarea 
              className="code-area"
              value={csharpOutput}
              readOnly
              style={{ background: 'rgba(0,0,0,0.3)', height: '335px' }}
              spellCheck="false"
            />
            
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
              <button className="btn" onClick={handleCopy} disabled={!csharpOutput || !!errorStatus}>
                <Copy size={18} /> {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
              <button className="btn btn-secondary" onClick={handleDownload} disabled={!csharpOutput || !!errorStatus}>
                <Download size={18} /> Download .cs
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;

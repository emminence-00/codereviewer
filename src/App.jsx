import { useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";
import BoxButton from "./components/BoxButton";
import { Editor } from "@monaco-editor/react";
import Select from "react-select";
import {options} from "./constant";
import { GoogleGenAI } from "@google/genai";
import MarkDown from "react-markdown"
import Loader from "./components/Loader";
import toast, { Toaster } from 'react-hot-toast';
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";

// The client gets the API key from the environment variable `VITE_GEMINI_API_KEY`.
const ai = new GoogleGenAI({apiKey:import.meta.env.VITE_GEMINI_API_KEY ?? ''});

async function reviewPrompt(code,selectedOption) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `
    You are an expert software engineer and code reviewer with deep experience in ${selectedOption.value}. I’m providing you with a piece of code that I’d like you to review as if you were conducting a professional code review for a production environment.
Please analyze the code thoroughly and provide detailed feedback covering the following aspects:
Code quality and readability: Is the code clear, well-organized, and maintainable?
Correctness: Are there any logical errors, bugs, or potential runtime issues?
Performance: Are there any inefficiencies or areas where performance can be improved?
Security: Identify any potential vulnerabilities or insecure patterns.
Best practices: Does the code follow industry standards and idioms for this language or framework?
Scalability and architecture: Is the structure sound for long-term growth or future changes?
Suggestions for improvement: Provide actionable advice and refactoring ideas, with brief examples if helpful.
Here is the code:
${code}
`,
  });
  return response.text;
}

async function fixPrompt(code, selectedOption) {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `
    You are an expert software engineer. Here is some code that may have issues. Please provide a fixed version of the code, correcting any bugs, improving performance, security, and following best practices for ${selectedOption.value}.
    Provide only the corrected code without any explanations or markdown formatting.
    Code:
    ${code}
    `,
  });
  return response.text;
}

function App() {
  const { theme } = useTheme();
  const [code,setCode] = useState('');

  const [loading,setLoading] = useState(false);
  const [response,setResponse] = useState('');

  const reviewCode = async () => {
    if(code===""){
      toast.error("Please enter some code to review!", {
        style: {
          background: '#1f1f1f',
          color: '#e5e5e5',
          border: '1px solid #4b4b4b',
        },
      });
      return;
    }
    setLoading(true)
    let data = await reviewPrompt(code,selectedOption)
    setResponse(data)
    setLoading(false)
  }


  const [selectedOption, setSelectedOption] = useState(options[0]);

  const fixCode = async () => {
    if(code===""){
      toast.error("Please enter some code to review!", {
        style: {
          background: '#1f1f1f',
          color: '#e5e5e5',
          border: '1px solid #4b4b4b',
        },
      });
      return
    }
    setLoading(true);
    let fixed = await fixPrompt(code, selectedOption);
    setCode(fixed);
    toast.success("Code fixed into your editor!", )
    setLoading(false);
  };

  // 🎨 Clean, minimal dark select styles
  const darkSelectStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: "#1f1f1f",
      border: state.isFocused ? "1px solid #3f3f46" : "1px solid #2d2d2d",
      borderRadius: 6,
      boxShadow: "none",
      minHeight: "38px",
      color: "#e5e5e5",
      transition: "all 0.15s ease",
      "&:hover": {
        borderColor: "#4b4b4b",
      },
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#252525",
      borderRadius: 6,
      marginTop: 6,
      boxShadow: "0 6px 12px rgba(0,0,0,0.4)",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#3b3b3b"
        : state.isFocused
        ? "#323232"
        : "transparent",
      color: "#e5e5e5",
      padding: "8px 12px",
      cursor: "pointer",
      transition: "background 0.1s ease",
    }),
    singleValue: (base) => ({
      ...base,
      color: "#e5e5e5",
    }),
    input: (base) => ({
      ...base,
      color: "#e5e5e5",
    }),
    placeholder: (base) => ({
      ...base,
      color: "#888",
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: "#888",
      "&:hover": { color: "#ccc" },
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
  };

  return (
    <>
      <Navbar />
      <div className="main flex items-center justify-between h-[calc(100vh-60px)] bg-gradient-to-br from-[#0f0f0f] to-[#1a1a1a] border-t border-zinc-800" style={{ background: 'var(--bg-primary)', borderTopColor: 'var(--border-primary)' }}>
        <div className="left w-1/2 h-full flex flex-col" style={{ borderRightColor: 'var(--border-primary)' }}>
          {/* Toolbar */}
          <div className="flex items-center gap-3 p-4 bg-[#141414] border-b border-zinc-800" style={{ backgroundColor: 'var(--bg-secondary)', borderBottomColor: 'var(--border-primary)' }}>
            <div className="w-full">
              <Select
                onChange={(e) => setSelectedOption(e)}
                value={selectedOption}
                styles={darkSelectStyles}
                options={options}
              />
            </div>
            <BoxButton onClick={fixCode} className="w-38">Fix Code</BoxButton>
            <BoxButton onClick={reviewCode} className="w-32">Review</BoxButton>
          </div>

          {/* Code editor */}
          <div className="flex-1 bg-[#0d0d0d]" style={{ backgroundColor: 'var(--bg-tertiary)' }}>
            <Editor
              theme={theme === 'dark' ? 'vs-dark' : 'light'}
              height="100%"
              language={selectedOption.value}
              value={code}
              onChange={(e) => setCode(e)}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                padding: { top: 12 },
                lineNumbers: 'on',
                roundedSelection: false,
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>
        </div>
        <div className="right overflow-y-scroll p-[10px]! bg-zinc-900 h-full w-1/2 " style={{ backgroundColor: 'var(--bg-nonary)' }}>
          <div className="topTab flex border-b border-zinc-800  items-center justify-between h-16" style={{ borderBottomColor: 'var(--border-primary)' }}>
            <p className="font-bold text-[17px]" style={{ color: 'var(--text-primary)' }}>Response: </p>
          </div>
          {loading ? (
            <div className="w-full h-[80%] flex justify-center items-center">
            <Loader/>
          </div>
          ):(
            <div className="markdown-content">
              <MarkDown>
                {response}
              </MarkDown>
            </div>
          )}
        </div>
      </div>
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1f1f1f',
            color: '#e5e5e5',
            border: '1px solid #4b4b4b',
            borderRadius: '8px',
          },
        }}
      />
    </>
  );
}

export default App;


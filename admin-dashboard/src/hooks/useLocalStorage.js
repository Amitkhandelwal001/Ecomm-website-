import { useState, useEffect } from "react";

function useLocalStorage(key, initialValue) {
  // 1. localStorage se initial value read karni hai
  const [value, setValue] = useState(() => {
  const savedValue = localStorage.getItem(key);

  return savedValue !== null
    ? JSON.parse(savedValue)
    : initialValue;
});

  // 2. useState se state manage karni hai

  // 3. useEffect se changes save karne hain
  useEffect(() => {
  localStorage.setItem(key, JSON.stringify(value));
}, [key, value]);

  // 4. state aur setter return karne hain
  return [value, setValue];
}

export default useLocalStorage;
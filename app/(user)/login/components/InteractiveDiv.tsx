"use client";

export default function InteractiveDiv() {
  const handleClick = async () => {
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      console.log(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  return <div onClick={handleClick}>asdf</div>;
}

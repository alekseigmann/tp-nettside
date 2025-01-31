"use client";
import useStudents from "@/app/hooks/useStudents";

function InteractiveDiv() {
  const data = useStudents();

  return <div onClick={() => console.log(data)}>asdfasdfasfd</div>;
}

export default InteractiveDiv;

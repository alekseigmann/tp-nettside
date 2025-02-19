"use client";
import useStudents from "@/app/hooks/useStudents";
import useGroups from "@/app/hooks/useGroups";
import { add } from "date-fns";

function InteractiveDiv() {
  const data = useStudents();
  const { getGroupById, getParentById, getChildrenById, createGroup } =
    useGroups();

  const { data: groupData, isLoading } = getChildrenById(1);

  const { mutateAsync: addGroup } = createGroup();

  return (
    <>
      <div onClick={() => console.log(groupData)}>get group</div>
      <div
        onClick={() =>
          addGroup({
            name: "webkom",
            contact_email: "asdfa@gmail.com",
            parent_group_name: "Alle",
          })
        }
      >
        add group
      </div>
    </>
  );
}

export default InteractiveDiv;

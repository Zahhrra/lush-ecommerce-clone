import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { updateUserName } from "../store/auth.slice";

const Personal = () => {

    const { user } = useSelector((state) => state.auth);

    const [name, setLocalName] = useState("");
    const dispatch = useDispatch();

    useEffect(() => {
        if (user?.name) {
            setLocalName(user.name); // update olunmuş name varsa onu göstər
        } else if (user?.email) {
            setLocalName(user.email.split("@")[0]); // default olaraq email-dən götür
        }
    }, [user]);


    const handleSave = () => {
        if (name.trim()) {
            dispatch(updateUserName(name.trim()));
        }
    };


    return (
        <div className="md:mt-39 mt-37 md:px-18 p-5 bg-[#FBF9EF]">
            <h2 className="text-md font-semibold py-3">Name*</h2>
            <input
                type="text"
                value={name}
                onChange={(e) => setLocalName(e.target.value)}
                className="border px-3 py-3 rounded-xl w-full max-w-sm"
            />
            <h2 className="text-md font-semibold py-3">Email*</h2>
            <input
                type="text"
                disabled
                value={user.email}
                className="border block px-3 py-3 rounded-xl w-full max-w-sm"
            />
            <button
                onClick={handleSave}
                className="mt-5 px-5 py-2 bg-black text-white rounded-full cursor-pointer"
            >
                Save
            </button>
        </div>
    );
};

export default Personal;

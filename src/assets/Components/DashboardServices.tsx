import { DB } from "../../firebase.tsx";
import { collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';


const dashboardCollectionRef = collection(DB, "PersonalFinancelogBookUserData");

class DashboardServices {
    addDashboardData = (newdata: any, userId: string) => {
        const dataWithUserId = { ...newdata, userId };
        return addDoc(dashboardCollectionRef, dataWithUserId);
    }

    updateDashboardData = (id: string, updatedData: any, userId: string) => {
        const dataDoc = doc(DB, "PersonalFinancelogBookUserData", id);
        const dataWithUserId = { ...updatedData, userId };
        return updateDoc(dataDoc, dataWithUserId);
    }

    deleteDashboardDataById = (id: string) => {
        const dataDoc = doc(DB, "PersonalFinancelogBookUserData", id);
        return deleteDoc(dataDoc);
    }

    getAllDashboardData = (userId: string) => {
        const q = query(dashboardCollectionRef, where("userId", "==", userId));
        return getDocs(q);
    }  

    getDashboardDataById = (id: string) => {
        const dataDoc = doc(DB, "PersonalFinancelogBookUserData", id);
        return getDoc(dataDoc);
    }
}


export default new DashboardServices();
import React, { useEffect, useState } from 'react'
import Header from '../components/Header'
import { Outlet } from 'react-router'
import Footer from '../components/Footer'
import { useDispatch } from 'react-redux'
import Basket from '../components/Basket'
import SearchModal from '../components/SearchModal'
import Scroll from '../components/Scroll'
import SupportButton from '../components/SupportButton'

import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { db, auth } from '../firebase/firebase.config'

import { setUser } from '../store/auth.slice'

import localNewsData from '/public/assets/data.json'
import localItemDetailsData from '/public/assets/itemDetails.json'

const PublicPage = () => {
  const [news, setNews] = useState([]);
  const [itemDetails, setItemDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocSnap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (userDocSnap.exists()) {
            dispatch(setUser(userDocSnap.data()));
          } else {
            dispatch(setUser(null));
          }
        } catch (error) {
          console.error("User datası çəkilərkən xəta:", error);
          dispatch(setUser(null));
        }
      } else {
        dispatch(setUser(null));
      }
    });

    const handleDataAndFirebase = async () => {
      try {
        const newsRef = doc(db, "siteData", "news");
        const detailsRef = doc(db, "siteData", "itemDetails");

        const newsSnap = await getDoc(newsRef);
        const detailsSnap = await getDoc(detailsRef);

        if (newsSnap.exists()) setNews(newsSnap.data());
        if (detailsSnap.exists()) setItemDetails(detailsSnap.data().list || []);

      } catch (error) {
        console.error("Firebase data oxunma xətası:", error);
      } finally {
        setLoading(false);
      }
    };

    handleDataAndFirebase();

    return () => unsubscribeAuth();
  }, [dispatch]);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const allItems = news?.categories?.flatMap(cat =>
    cat.subcategories.flatMap(sub => sub.items)
  ) || [];

  const filteredItems = allItems.filter(item => {
    const nameMatch = item.name?.toLowerCase().includes(searchTerm.toLowerCase());

    let typeMatch = false;
    if (Array.isArray(item.filters?.types)) {
      typeMatch = item.filters.types.some(type =>
        type.toLowerCase().includes(searchTerm.toLowerCase())
      );
    } else if (typeof item.filters?.types === "string") {
      typeMatch = item.filters.types.toLowerCase().includes(searchTerm.toLowerCase());
    }

    return nameMatch || typeMatch;
  });

  const [basketOpen, setBasketOpen] = useState(false);

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center font-bold text-xl">Loading...</div>;
  }

  return (
    <>
      <Scroll />
      <Header news={news} setBasketOpen={setBasketOpen} searchTerm={searchTerm} setSearchTerm={setSearchTerm} searchModalOpen={searchModalOpen} setSearchModalOpen={setSearchModalOpen} />
      {searchModalOpen && (
        <SearchModal
          news={news}
          itemDetails={itemDetails}   
          setBasketOpen={setBasketOpen}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          filteredItems={filteredItems}
          onClose={() => setSearchModalOpen(false)}
        />
      )}

      <Outlet context={{ news, itemDetails, basketOpen, setBasketOpen, searchTerm, filteredItems, searchModalOpen, setSearchModalOpen }} />
      <Basket isOpen={basketOpen} onClose={() => setBasketOpen(false)} />
      <Footer />
      <SupportButton />
    </>
  )
}

export default PublicPage;
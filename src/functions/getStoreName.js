import axios from "axios";
import secret_key from "../plugins/md5decrypt";

let apiUrl = process.env.VUE_APP_API_URL
const httpRequest = {
  //******************************************************//
  //  GET CATEGORY REQUEST IN CategoryInformation TABLE  //
  //*****************************************************//
  getStoreData(data) {
    return Promise.resolve(
      axios
      .get(`${apiUrl}/storename/api/getStore`, {
        headers: {
          authorization: `Bearer ${secret_key(data)}`, // Assuming Bearer token
        },
      })
    );
  },

  getStore(token,paperPrint){
    return Promise.resolve(
      axios
      // PUT has no body here; the auth header must go in the config (3rd argument).
      .put(`${apiUrl}/storename/api/updateRecieptStore/1/${paperPrint}`, null, {
        headers: {
          authorization: `Bearer ${secret_key(token)}`, // Assuming Bearer token
        },
      })
    )
  },

  // Called by newPOS.vue after printing a receipt.
  updateReciept(token, paperPrint) {
    return this.getStore(token, paperPrint);
  }


};

export default httpRequest;

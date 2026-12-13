<template>
  <div>
    <v-container fluid>
      <h1>Account</h1>
      <v-row>
        <v-col cols="12" sm="6">
          <v-text-field outlined rounded color="primary" dense label="Search" />
        </v-col>
        <v-col cols="12" sm="6" class="text-right">
          <v-btn
            :style="hasAccess('Account Registration', 'add') ? '' : 'display:none;'"
            @click="openDialog()"
            rounded
            color="primary"
            dense
            >Add Employee</v-btn
          >
          <!-- <v-btn rounded color="success" dense>Data Extraction</v-btn> -->
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12">
          <v-simple-table class="border">
            <thead>
              <tr style="background-color: #1976d2">
                <th style="color: white">Name</th>
                <th style="color: white">Username</th>
                <th style="color: white">Acces Right</th>
                <th style="color: white">Action</th>
                <th style="color: white">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                :style="
                  items.stock == 0
                    ? 'background-color:#FFBB64;'
                    : items.stock <= 5
                    ? 'background-color:#CE4257;color:white;'
                    : ''
                "
                v-for="(items, index) in all_products"
                :key="index"
              >
                <td>{{ items.fullname }}</td>
                <td>{{ items.username }}</td>
                <td>
                  <v-btn color="primary" x-small @click="viewAccessDialog(items.access)"
                    >View Access</v-btn
                  >
                </td>
                <td>
                  <v-icon
                    :style="
                      hasAccess('Account Registration', 'edit') ? '' : 'display:none;'
                    "
                    color="primary"
                    @click="editInventory(items)"
                    >mdi-pencil</v-icon
                  >
                </td>
                <td>
                  <v-switch
                    :style="
                      hasAccess('Account Registration', 'edit') ? '' : 'display:none;'
                    "
                    :input-value="items.status !== 'inactive'"
                    :label="items.status === 'inactive' ? 'Inactive' : 'Active'"
                    color="success"
                    hide-details
                    dense
                    class="mt-0 pt-0"
                    @change="setStatus(items, $event)"
                  ></v-switch>
                </td>
              </tr>
            </tbody>
          </v-simple-table>
        </v-col>
      </v-row>
      <v-row
        ><v-col>
          <v-pagination
            v-model="currentPage"
            :length="numPages"
            @input="changePage"
          /> </v-col
      ></v-row>
      <v-dialog v-model="add_dialog" width="40%">
        <v-card>
          <v-card-title> {{editButton?"Update":'Add'}} Employee </v-card-title>
          <v-card-text>
            <v-text-field
              v-model="insertItem.fullname"
              label="Full Name"
              outlined
              dense
            ></v-text-field>
            <v-text-field
              v-model="insertItem.username"
              label="Username"
              outlined
              dense
            ></v-text-field>
            <v-text-field
              v-if="!editButton"
              v-model="insertItem.password"
              label="Password"
              outlined
              dense
              :error-messages="passwordValidationMessage"
              append-outer-icon="mdi-clipboard-outline"
              @click:append-outer="copyText"
            ></v-text-field>
            <v-btn v-if="!editButton" small color="primary" @click="autoGeneratePassword()">Generate Password</v-btn>
            <v-btn v-else small color="primary" @click="openChangePasswordDialog">
              Change Password
            </v-btn>
            <v-select
              v-model="accountType"
              :items="accountTypes"
              label="Account Type"
              outlined
              dense
              class="mt-4"
              @change="applyAccountType"
            ></v-select>
            <v-simple-table>
              <thead>
                <tr>
                  <th>Drawer Link</th>
                  <th>Access Right</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in tableData" :key="index">
                  <td>{{ row.drawerLink }}</td>
                  <td>
                    <label>
                      <input type="checkbox" v-model="row.accessRights.add" :disabled="permissionIsDisabled(row)" />
                      Add
                    </label>
                    <label>
                      <input type="checkbox" v-model="row.accessRights.read" :disabled="permissionIsDisabled(row)" />
                      Read
                    </label>
                    <label>
                      <input type="checkbox" v-model="row.accessRights.edit" :disabled="permissionIsDisabled(row)" />
                      Edit
                    </label>
                    <label>
                      <input type="checkbox" v-model="row.accessRights.delete" :disabled="permissionIsDisabled(row)" />
                      Delete
                    </label>
                  </td>
                </tr>
              </tbody>
            </v-simple-table>
            <!-- <v-autocomplete
              v-model="insertItem.access"
              multiple
              chips
              label="Acces Right"
              :items="['Read', 'Write', 'Edit', 'Delete']"
              outlined
              dense
            ></v-autocomplete>
            <v-autocomplete
              v-model="insertItem.drawer_access"
              multiple
              chips
              label="Acces Link"
              :items="[
                'Inventories',
                'Discount',
                'Return and Exchange',
                'Sale Report',
                'Category',
                'Transaction Logs',
                'Void Logs',
              ]"
              outlined
              dense
            ></v-autocomplete> -->

            <v-btn
              :disabled="requiredAccountFieldIsBlank || !passwordMeetsRequirements"
              class="mt-1"
              :style="!addButton ? 'display:none;' : ''"
              @click="insertInventory(insertItem)"
              color="success"
              block
            >
              SAVE
            </v-btn>
            <v-btn
              class="mt-1"
              :style="!editButton ? 'display:none;' : ''"
              @click="updateInventory(insertItem)"
              color="success"
              block
            >
              UPDATE
            </v-btn>
          </v-card-text>
        </v-card>
      </v-dialog>
      <v-dialog v-model="changePasswordDialog" max-width="500px">
        <v-card>
          <v-card-title>Change Password</v-card-title>
          <v-card-text>
            <v-text-field
              v-model="passwordForm.newPassword"
              label="New Password"
              type="password"
              outlined
              dense
              :error-messages="newPasswordValidationMessage"
            ></v-text-field>
            <v-text-field
              v-model="passwordForm.confirmPassword"
              label="Confirm Password"
              type="password"
              outlined
              dense
              :error-messages="confirmPasswordValidationMessage"
            ></v-text-field>
          </v-card-text>
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn text @click="closeChangePasswordDialog">Cancel</v-btn>
            <v-btn
              color="success"
              :disabled="!changePasswordFormIsValid"
              @click="changePassword"
            >
              Update Password
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
      <!-- ACCESS TABLE -->
      <v-dialog v-model="openAccess">
        <v-card>
          <v-card-title></v-card-title>
          <v-card-text>
            <v-simple-table>
              <thead>
                <tr>
                  <th>Drawer Link</th>
                  <th>Access Right</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in viewAccessTable" :key="index">
                  <td>{{ row.drawerLink }}</td>
                  <td>
                    <label>
                      <!-- <input disabled type="checkbox" v-model="row.accessRights.add" /> -->
                      <v-icon v-if="row.accessRights.add">mdi-check</v-icon>
                      <v-icon v-else>mdi-radiobox-blank</v-icon>Add
                    </label>
                    <label>
                      <v-icon v-if="row.accessRights.read">mdi-check</v-icon>
                      <v-icon v-else>mdi-radiobox-blank</v-icon>Read
                    </label>
                    <label>
                      <v-icon v-if="row.accessRights.edit">mdi-check</v-icon>
                      <v-icon v-else>mdi-radiobox-blank</v-icon>Edit
                    </label>
                    <label>
                      <v-icon v-if="row.accessRights.delete">mdi-check</v-icon>
                      <v-icon v-else>mdi-radiobox-blank</v-icon>Delete
                    </label>
                  </td>
                </tr>
              </tbody>
            </v-simple-table>
          </v-card-text>
        </v-card>
      </v-dialog>
    </v-container>
  </div>
</template>

<script>
import { ACCOUNT_TYPES, defaultAccess, enforceAccess, hasAnyPermission, inferAccountType, isAdminModule } from "../functions/accountAccess";
import axios from "axios";
import moment from "moment";
import _ from "lodash";
import copy from "copy-to-clipboard";
import Swal from "sweetalert2";
import secret_key from "../plugins/md5decrypt";

export default {
  data: () => {   
    return {
      openAccess: false,
      viewAccessTable: [],
      accountType: "Cashier",
      accountTypes: ACCOUNT_TYPES,
      tableData: defaultAccess("Cashier"),
      apiUrl: process.env.VUE_APP_API_URL,

      currentPage: 1, // Current page number
      itemsPerPage: 5, // Number of items per page
      addButton: false,
      editButton: false,
      add_dialog: false,
      changePasswordDialog: false,
      passwordForm: {
        newPassword: "",
        confirmPassword: "",
      },
      showDatePicker: false,
      from_date: null,
      all_products: [],
      low_products: false,
      filter_all: false,
      no_products: false,
      insertItem: {},
      menu: false,
      date: "",
    };
  },
  computed: {
    passwordMeetsRequirements() {
      const password = String(this.insertItem.password || "");

      return (
        password.length >= 8 &&
        /[a-z]/.test(password) &&
        /[A-Z]/.test(password) &&
        /\d/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
      );
    },
    passwordValidationMessage() {
      if (!this.insertItem.password || this.passwordMeetsRequirements) {
        return "";
      }

      return "Use at least 8 characters with uppercase, lowercase, number, and special character.";
    },
    newPasswordValidationMessage() {
      if (!this.passwordForm.newPassword || this.validatePasswordValue(this.passwordForm.newPassword)) {
        return "";
      }

      return "Use at least 8 characters with uppercase, lowercase, number, and special character.";
    },
    confirmPasswordValidationMessage() {
      if (
        !this.passwordForm.confirmPassword ||
        this.passwordForm.confirmPassword === this.passwordForm.newPassword
      ) {
        return "";
      }

      return "Passwords do not match.";
    },
    changePasswordFormIsValid() {
      return (
        this.validatePasswordValue(this.passwordForm.newPassword) &&
        this.passwordForm.confirmPassword === this.passwordForm.newPassword
      );
    },
    usernameIsBlank() {
      return !String(this.insertItem.username || "").trim();
    },
    requiredAccountFieldIsBlank() {
      return (
        !String(this.insertItem.fullname || "").trim() ||
        this.usernameIsBlank ||
        !String(this.insertItem.password || "").trim()
      );
    },
    paginatedItems() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.InventoriesProduct.slice(startIndex, endIndex);
    },
    numPages() {
      return Math.ceil(this.InventoriesProduct.length / this.itemsPerPage);
    },
    InventoriesProduct() {
      let filteredProducts = this.all_products;
      // Apply filter if necessary
      if (this.low_products) {
        filteredProducts = _.filter(filteredProducts, (item) => item.stock <= 5);
      } else if (this.no_products) {
        filteredProducts = _.filter(filteredProducts, (item) => item.stock === 0);
      }
      return filteredProducts;
    },
  },
  methods: {
    validatePasswordValue(password) {
      const passwordValue = String(password || "");
      return (
        passwordValue.length >= 8 &&
        /[a-z]/.test(passwordValue) &&
        /[A-Z]/.test(passwordValue) &&
        /\d/.test(passwordValue) &&
        /[^A-Za-z0-9]/.test(passwordValue)
      );
    },
    validatePassword(password) {
      const isValid = this.validatePasswordValue(password);

      if (!isValid) {
        Swal.fire({
          title: "Invalid password",
          text: "Provide a password with at least 8 characters, including uppercase, lowercase, number, and special character.",
          icon: "error",
        });
        return false;
      }

      return true;
    },
    applyAccountType() {
      this.tableData = defaultAccess(this.accountType);
    },
    permissionIsDisabled(row) {
      return this.accountType === "Admin" || isAdminModule(row.drawerLink);
    },
    enforceAccountAccess() {
      this.tableData = enforceAccess(this.accountType, this.tableData);
    },
    accessHasPermission() {
      if (hasAnyPermission(this.tableData)) return true;
      Swal.fire("Select at least one permission", "An account must have at least one access right.", "error");
      return false;
    },
    viewAccessDialog(access) {
      this.openAccess = true;
      // console.log( access)
      this.viewAccessTable = [...JSON.parse(access)];
      console.log(this.viewAccessTable);
    },
    copyText() {
      copy(this.insertItem.password, {
        debug: true,
        message: "copied",
      });
      alert("copied");
    },
    changePage(page) {
      this.currentPage = page;
    },

    toggleLowStockFilter() {
      this.low_products = !this.low_products;
      this.no_products = false; // Reset no stock filter
      this.filter_all = false; // Reset total products filter
    },
    // Add method to toggle no stock filter
    toggleNoStockFilter() {
      this.no_products = !this.no_products;
      this.low_products = false; // Reset low stock filter
      this.filter_all = false; // Reset total products filter
    },
    // Add method to reset all filters
    resetFilters() {
      this.filter_all = true;
      this.low_products = false;
      this.no_products = false;
    },
    allProductStocks() {
      return this.all_products.length;
    },
    lowStockProducts() {
      let get_low_products = this.all_products.filter((rec) => {
        if (rec.stock <= 5 && rec.stock != 0) {
          return rec;
        }
      });
      return get_low_products.length;
    },
    outOfStockProducts() {
      let get_out_of_stocks_products = this.all_products.filter((rec) => {
        if (rec.stock == 0) {
          return rec;
        }
      });
      return get_out_of_stocks_products.length;
    },
    totalPrice(val) {
      return val.stock * val.salesPrice;
    },
    overallCapital(val) {
      var totalallCapital = null;
      totalallCapital = val.stock * val.salesPrice;
      //  totalCapital = val.salesPrice - val.originalPrice
      return !totalallCapital ? 0 : totalallCapital;
    },
    capitalPerItem(val) {
      var totalCapital = null;
      totalCapital = val.salesPrice - val.originalPrice;
      //  totalCapital = val.salesPrice - val.originalPrice
      return !totalCapital ? 0 : totalCapital;
    },
    async setStatus(val, isActive) {
      const newStatus = isActive ? "active" : "inactive";

      // Confirm before deactivating; activating is applied immediately.
      if (newStatus === "inactive") {
        const result = await Swal.fire({
          title: "Deactivate this account?",
          text: `${val.username} will no longer be able to log in until reactivated.`,
          icon: "warning",
          showCancelButton: true,
          confirmButtonColor: "#d33",
          cancelButtonColor: "#3085d6",
          confirmButtonText: "Yes, deactivate",
        });
        if (!result.isConfirmed) {
          // User cancelled: resync the switch with the server state.
          this.getAllProducts();
          return;
        }
      }

      try {
        // The server rejects self-deactivation and missing permissions.
        await axios.post(
          `${this.apiUrl}/account/api/setStatus`,
          { id: val.id, status: newStatus },
          {
            headers: {
              authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`,
            },
          }
        );

        const audit_logs = {
          action: newStatus === "active" ? "Activate Account" : "Deactivate Account",
          description: `${newStatus === "active" ? "Activated" : "Deactivated"} Employee: ${val.username}`,
          quantity: 1,
          drawer_link: `Accounts`,
          date: moment().format("YYYY-MM-DD hh:mm:ss"),
          transaction_by: this.$store.state.storedEmp.userdetails[0].fullname,
        };
        axios.post(`${this.apiUrl}/audit/api/addLogs`, audit_logs, {
          headers: {
            authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`,
          },
        });

        Swal.fire({
          title: newStatus === "active" ? "Activated" : "Deactivated",
          text: `The account has been ${newStatus === "active" ? "activated" : "deactivated"}.`,
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
        this.getAllProducts();
      } catch (err) {
        Swal.fire(
          "Unable to update status",
          err.response?.data?.message || "Please try again.",
          "error"
        );
        // Resync the switch with the server's actual state.
        this.getAllProducts();
      }
    },
    editInventory(val) {
      const access = typeof val.access === "string" ? JSON.parse(val.access) : val.access;
      this.accountType = inferAccountType(access);
      this.tableData = enforceAccess(this.accountType, access);
      this.addButton = false;
      this.add_dialog = true;
      this.insertItem = { ...val };
      this.editButton = true;
      // this.autoGeneratePassword();
    },
    openDialog() {
      this.add_dialog = true;
      this.addButton = true;
      this.editButton = false;
      this.insertItem = {};
      this.accountType = "Cashier";
      this.applyAccountType();
      this.autoGeneratePassword();
    },
    autoGeneratePassword() {
      const requiredCharacters = [
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        "abcdefghijklmnopqrstuvwxyz",
        "0123456789",
        "!@#$%^&*",
      ];
      const allCharacters = requiredCharacters.join("");
      const passwordCharacters = requiredCharacters.map(
        (characters) => characters[Math.floor(Math.random() * characters.length)]
      );

      while (passwordCharacters.length < 8) {
        passwordCharacters.push(
          allCharacters[Math.floor(Math.random() * allCharacters.length)]
        );
      }

      this.insertItem.password = passwordCharacters
        .sort(() => Math.random() - 0.5)
        .join("");
      // console.log(this.insertItem.password);
    },
    getAllProducts() {
      axios
        .get(`${this.apiUrl}/account/api/getAccount`, {
          headers: {
            authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`, // Assuming Bearer token
          },
        })
        .then((res) => {
          this.all_products = res.data.filter((rec) => {
            // rec.access = JSON.parse(rec.access);
            // rec.drawer_access = JSON.parse(rec.drawer_access);
            return rec;
          });
          console.log(this.all_products);
        });
    },
    updateInventory(val) {
      this.enforceAccountAccess();
      if (!this.accessHasPermission()) return false;

      const accountData = { ...val, access: this.tableData };
      delete accountData.password;
      axios
        .post(`${this.apiUrl}/account/api/updateAccount`, accountData, {
          headers: {
            authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`, // Assuming Bearer token
          },
        })
        .then(() => {
          // this.all_products.push(this.insertItem);
          alert("ITEM UPDATED");
          this.add_dialog = false;
          let audit_logs = {
            action: `Update Account`,
            description: `Update Employee: ${this.insertItem.full}`,
            product_number: val.productNumber,
            quantity: 1,
            drawer_link: `Accounts`,
            date: moment().format("YYYY-MM-DD hh:mm:ss"),
            transaction_by:this.$store.state.storedEmp.userdetails[0].fullname
          };
          axios.post(`${this.apiUrl}/audit/api/addLogs`, audit_logs, {
            headers: {
              authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`, // Assuming Bearer token
            },
          });
          window.location.reload();
          this.getAllProducts();
        })
        .catch((err) => {
          Swal.fire("Unable to update account", err.response?.data?.message || String(err), "error");
        });
    },
    openChangePasswordDialog() {
      this.passwordForm = { newPassword: "", confirmPassword: "" };
      this.changePasswordDialog = true;
    },
    closeChangePasswordDialog() {
      this.changePasswordDialog = false;
      this.passwordForm = { newPassword: "", confirmPassword: "" };
    },
    changePassword() {
      if (!this.changePasswordFormIsValid) {
        Swal.fire("Invalid password", "Check that the passwords meet the requirements and match.", "error");
        return;
      }

      axios
        .post(
          `${this.apiUrl}/account/api/changePassword`,
          { id: this.insertItem.id, password: this.passwordForm.newPassword },
          {
            headers: {
              authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`,
            },
          }
        )
        .then(() => {
          this.closeChangePasswordDialog();
          Swal.fire("Password updated", "", "success");
        })
        .catch((err) => {
          Swal.fire("Unable to update password", err.response?.data?.message || String(err), "error");
        });
    },
    insertInventory() {
      if(
        !String(this.insertItem.fullname || "").trim() ||
        this.usernameIsBlank ||
        !String(this.insertItem.password || "").trim()
      ){
        Swal.fire("Please complete the details", "", "error");
        return false
      }
      if (!this.validatePassword(this.insertItem.password)) {
        return false;
      }
      this.enforceAccountAccess();
      if (!this.accessHasPermission()) return false;
      console.log(this.tableData);
      this.insertItem.access = this.tableData;
      let add_data = this.insertItem;
      console.log(add_data);
      axios
        .post(`${this.apiUrl}/account/api/addAccount`, add_data, {
          headers: {
            authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`, // Assuming Bearer token
          },
        })
        .then(() => {
          this.all_products.push(this.insertItem);
          this.add_dialog = false;

          let audit_logs = {
            action: `Added New Employee`,
            description: `NEW Employee: ${this.insertItem.full}`,
            product_number: null,
            quantity: 1,
            drawer_link: `Accounts`,
            date: moment().format("YYYY-MM-DD hh:mm:ss"),
            transaction_by:this.$store.state.storedEmp.userdetails[0].fullname
          };
          axios
            .post(`${this.apiUrl}/audit/api/addLogs`, audit_logs, {
              headers: {
                authorization: `Bearer ${secret_key(this.$store.state.storedEmp.token)}`, // Assuming Bearer token
              },
            })
            .then(() => {
              Swal.fire("Saved!", "", "success");
              window.location.reload();
            });
        })
        .catch((err) => {
          Swal.fire("Unable to save account", err.response?.data?.message || String(err), "error");
        });
    },
  },
  mounted() {
    this.getAllProducts();
  },
};
</script>

<style scoped>
/* Apply custom styles to remove padding */
.no-padding {
  background-color: #1976d2;
  color: white;
}

@keyframes blink {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}

.blink {
  animation: blink 1s infinite;
}
</style>

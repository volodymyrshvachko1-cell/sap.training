sap.ui.define([
  "./Base.controller",
  "sap/ui/model/json/JSONModel"
], function(BaseController, JSONModel) {
  "use strict";
  return BaseController.extend("training.controller.App", {
    onInit: function() {
      const oData = {
        Books: [
          { ID: "1", Name: "Dune", Author: "Frank Herbert", Genre: "Sci-Fi", ReleaseDate: "1965-08-01", AvailableQuantity: 10 },
          { ID: "2", Name: "1984", Author: "George Orwell", Genre: "Dystopian", ReleaseDate: "1949-06-08", AvailableQuantity: 7 }
        ]
      };
      const oModel = new JSONModel(oData);
      this.getView().setModel(oModel, "books");
    },
    onAddRecord: function() {
        const oDialog = this.byId("addDialog");
        oDialog.open();
    },

    onDialogClose: function() {
        this.byId("addDialog").close();
    },

    onSaveRecord: function() {
        const oModel = this.getModel("books");
        const aBooks = oModel.getProperty("/Books") || [];


        const oNewBook = {
            ID: Date.now().toString(),
            Name: this.byId("inpName").getValue(),
            Author: this.byId("inpAuthor").getValue(),
            Genre: this.byId("inpGenre").getValue(),
            ReleaseDate: this.byId("inpDate").getDateValue()?.toISOString().slice(0, 10) || "",
            AvailableQuantity: parseInt(this.byId("inpQuantity").getValue(), 10) || 0
        };

        // Добавляем новую запись
        oModel.setProperty("/Books", [...aBooks, oNewBook]);

        // Очистка и закрытие
        this.byId("inpName").setValue("");
        this.byId("inpAuthor").setValue("");
        this.byId("inpGenre").setValue("");
        this.byId("inpDate").setValue(null);
        this.byId("inpQuantity").setValue("");
        this.onDialogClose();
    },

    onDeleteRecord: function() {
      const oTable = this.byId("booksTable");
      const oSelected = oTable.getSelectedItem();
      if (!oSelected) return;

      const sPath = oSelected.getBindingContext("books").getPath();
      const iIndex = parseInt(sPath.split("/")[2], 10);

      const oModel = this.getModel("books");
      const aBooks = oModel.getProperty("/Books");


      const aUpdated = aBooks.filter((_, index) => index !== iIndex);
      oModel.setProperty("/Books", aUpdated);

      oTable.removeSelections(true);
    }, 

    onSort: function(sField, bDescending) {
      const oModel = this.getModel("books");
      const aBooks = oModel.getProperty("/Books");


      if (!aBooks || aBooks.length === 0) return;


    const aSorted = [...aBooks].sort((a, b) => {
        const vA = a[sField];
        const vB = b[sField];


    if (typeof vA === "number" && typeof vB === "number") {
      return bDescending ? vB - vA : vA - vB;
    }


    if (sField === "ReleaseDate") {
      const tA = new Date(vA).getTime();
      const tB = new Date(vB).getTime();
      return bDescending ? tB - tA : tA - tB;
    }


    return bDescending
      ? vB.localeCompare(vA)
      : vA.localeCompare(vB);
    });

    oModel.setProperty("/Books", aSorted);
    },

    onSortByNameAsc: function() {
      this.onSort("Name", false); // ascending
    },

    onSortByNameDesc: function() {
      this.onSort("Name", true);  // descending
    }
    
  });
});
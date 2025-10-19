sap.ui.define([
  "sap/ui/model/json/JSONModel",
  "sap/ui/model/resource/ResourceModel"
], function(JSONModel, ResourceModel) {
  "use strict";

  return {
    createBooksModel: function() {
      const oModel = new JSONModel();

      oModel.setDefaultBindingMode(sap.ui.model.BindingMode.TwoWay);
      oModel.loadData("model/books.json");

      return oModel;
    },
    

    createResourceModel: function(sBundleName) {
      return new ResourceModel({
        bundleName: sBundleName
      });
    }
  };
});
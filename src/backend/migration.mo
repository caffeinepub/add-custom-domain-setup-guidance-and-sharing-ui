import Map "mo:core/Map";
import Text "mo:core/Text";
import Storage "blob-storage/Storage";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

module {
  type OldActor = {
    images : Map.Map<Text, Storage.ExternalBlob>;
  };

  type NewActor = {
    images : Map.Map<Text, {
      blob : Storage.ExternalBlob;
      owner : Principal;
    }>;
  };

  public func run(old : OldActor) : NewActor {
    let newImages = old.images.map<Text, Storage.ExternalBlob, {
      blob : Storage.ExternalBlob;
      owner : Principal;
    }>(
      func(_id, blob) {
        { blob; owner = Principal.anonymous() };
      }
    );
    { images = newImages };
  };
};

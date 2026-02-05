import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Migration "migration";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

(with migration = Migration.run)
actor {
  include MixinStorage();

  // Access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type UserProfile = { name : Text };
  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Image handling
  type Image = {
    blob : Storage.ExternalBlob;
    owner : Principal;
  };

  let images = Map.empty<Text, Image>();

  public shared ({ caller }) func uploadImage(id : Text, blob : Storage.ExternalBlob) : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upload images");
    };
    images.add(id, { blob; owner = caller });
    id;
  };

  public query ({ caller }) func listImages() : async [(Text, Principal, Storage.ExternalBlob)] {
    images.toArray().map<(Text, Image), (Text, Principal, Storage.ExternalBlob)>(
      func((id, image)) { (id, image.owner, image.blob) }
    );
  };

  public query ({ caller }) func getImage(id : Text) : async ?Storage.ExternalBlob {
    switch (images.get(id)) {
      case (null) { null };
      case (?image) { ?image.blob };
    };
  };

  public shared ({ caller }) func deleteImage(id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete images");
    };
    switch (images.get(id)) {
      case (null) {
        Runtime.trap("Image not found");
      };
      case (?image) {
        if (image.owner != caller) {
          Runtime.trap("Unauthorized: Only the image owner can delete this image");
        };
        images.remove(id);
      };
    };
  };
};

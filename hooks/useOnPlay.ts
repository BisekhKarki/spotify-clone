import { Song } from "@/types";
import usePlayer from "./usePlayerStore";
import useAuthModal from "./useAuthModal";
import { useUser } from "./useUser";
import useSubscribeModal from "./useSubscribeModal";

const useOnPlay = (song: Song[]) => {
  const player = usePlayer();
  const authModal = useAuthModal();
  const { user, subscription } = useUser();
  const subscriptionModal = useSubscribeModal();

  const onPlay = (id: string) => {
    if (!user) {
      return authModal.onOpen();
    }

    if (!subscription) return subscriptionModal.onOpen();

    player.setId(id);
    player.setIds(song.map((song) => song.id));
  };

  return onPlay;
};

export default useOnPlay;

import React from "react";
import { View, Pressable, Text } from "react-native";
export function Navigation({
  titles,
  page,
  nav,
  ink,
  paper,
  busy,
}: {
  titles: string[];
  page: number;
  nav: (i: number) => void;
  ink: string;
  paper: string;
  busy: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        padding: 5,
        backgroundColor: paper,
        borderTopWidth: 1,
        borderColor: "#77aa9833",
      }}
    >
      {[0, 2, 3, 6, 7].map((id, i) => (
        <Pressable
          disabled={busy}
          key={id}
          accessibilityLabel={
            titles[id] + " · " + (titles[0] === "Home" ? "Tab" : "تبويب")
          }
          accessibilityRole="tab"
          accessibilityLanguage={titles[0] === "Home" ? "en" : "ar"}
          accessibilityState={{ selected: page === id, disabled: busy }}
          onPress={() => nav(id)}
          style={{
            flex: 1,
            paddingVertical: 7,
            alignItems: "center",
            borderRadius: 15,
            backgroundColor: id === page ? "#006755" : paper,
          }}
        >
          <Text style={{ fontSize: 20, color: id === page ? "white" : ink }}>
            {["⌂", "✚", "▦", "▥", "•••"][i]}
          </Text>
          <Text
            style={{
              fontSize: 13,
              fontWeight: "600",
              textAlign: "center",
              color: id === page ? "white" : ink,
            }}
          >
            {titles[id]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
